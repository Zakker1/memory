const express = require('express');
const cors = require('cors');
const multer = require('multer');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const SECRET_KEY = 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

// Создание папки для загрузок
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}

// Настройка multer для загрузки файлов
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|mp4|mov|avi/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Недопустимый тип файла'));
        }
    }
});

// Временное хранилище данных (в продакшене использовать PostgreSQL)
let users = [];
let memories = [];
let familyMembers = [];

// Middleware для проверки токена
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Требуется авторизация' });
    }

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Недействительный токен' });
        }
        req.user = user;
        next();
    });
};

// ==================== АУТЕНТИФИКАЦИЯ ====================

// Регистрация
app.post('/api/auth/register', async (req, res) => {
    try {
        const { email, password, name } = req.body;

        // Проверка существующего пользователя
        if (users.find(u => u.email === email)) {
            return res.status(400).json({ error: 'Пользователь уже существует' });
        }

        // Хеширование пароля
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = {
            id: users.length + 1,
            email,
            password: hashedPassword,
            name,
            createdAt: new Date().toISOString()
        };

        users.push(user);

        const token = jwt.sign({ id: user.id, email: user.email }, SECRET_KEY, { expiresIn: '7d' });

        res.status(201).json({
            message: 'Пользователь создан',
            token,
            user: { id: user.id, email: user.email, name: user.name }
        });
    } catch (error) {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// Вход
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = users.find(u => u.email === email);
        if (!user) {
            return res.status(401).json({ error: 'Неверные учетные данные' });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ error: 'Неверные учетные данные' });
        }

        const token = jwt.sign({ id: user.id, email: user.email }, SECRET_KEY, { expiresIn: '7d' });

        res.json({
            token,
            user: { id: user.id, email: user.email, name: user.name }
        });
    } catch (error) {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// ==================== ВОСПОМИНАНИЯ ====================

// Получить все воспоминания пользователя
app.get('/api/memories', authenticateToken, (req, res) => {
    const userMemories = memories.filter(m => m.userId === req.user.id);
    res.json(userMemories);
});

// Получить воспоминание по ID
app.get('/api/memories/:id', authenticateToken, (req, res) => {
    const memory = memories.find(m => m.id === parseInt(req.params.id) && m.userId === req.user.id);
    
    if (!memory) {
        return res.status(404).json({ error: 'Воспоминание не найдено' });
    }

    res.json(memory);
});

// Создать воспоминание
app.post('/api/memories', authenticateToken, upload.array('photos', 10), (req, res) => {
    try {
        const { title, date, location, category, description, tags } = req.body;

        const memory = {
            id: memories.length + 1,
            userId: req.user.id,
            title,
            date,
            location,
            category,
            description,
            tags: tags ? JSON.parse(tags) : [],
            photos: req.files ? req.files.map(f => `/uploads/${f.filename}`) : [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        memories.push(memory);

        res.status(201).json(memory);
    } catch (error) {
        res.status(500).json({ error: 'Ошибка создания воспоминания' });
    }
});

// Обновить воспоминание
app.put('/api/memories/:id', authenticateToken, (req, res) => {
    const memoryIndex = memories.findIndex(m => m.id === parseInt(req.params.id) && m.userId === req.user.id);

    if (memoryIndex === -1) {
        return res.status(404).json({ error: 'Воспоминание не найдено' });
    }

    const updatedMemory = {
        ...memories[memoryIndex],
        ...req.body,
        updatedAt: new Date().toISOString()
    };

    memories[memoryIndex] = updatedMemory;

    res.json(updatedMemory);
});

// Удалить воспоминание
app.delete('/api/memories/:id', authenticateToken, (req, res) => {
    const memoryIndex = memories.findIndex(m => m.id === parseInt(req.params.id) && m.userId === req.user.id);

    if (memoryIndex === -1) {
        return res.status(404).json({ error: 'Воспоминание не найдено' });
    }

    // Удаление связанных файлов
    const memory = memories[memoryIndex];
    if (memory.photos) {
        memory.photos.forEach(photo => {
            const filePath = path.join(__dirname, photo);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        });
    }

    memories.splice(memoryIndex, 1);

    res.json({ message: 'Воспоминание удалено' });
});

// Поиск воспоминаний
app.get('/api/memories/search', authenticateToken, (req, res) => {
    const { query, category, dateFrom, dateTo } = req.query;
    let results = memories.filter(m => m.userId === req.user.id);

    if (query) {
        results = results.filter(m => 
            m.title.toLowerCase().includes(query.toLowerCase()) ||
            m.description.toLowerCase().includes(query.toLowerCase()) ||
            m.location.toLowerCase().includes(query.toLowerCase())
        );
    }

    if (category) {
        results = results.filter(m => m.category === category);
    }

    if (dateFrom) {
        results = results.filter(m => new Date(m.date) >= new Date(dateFrom));
    }

    if (dateTo) {
        results = results.filter(m => new Date(m.date) <= new Date(dateTo));
    }

    res.json(results);
});

// ==================== СЕМЕЙНЫЕ ЧЛЕНЫ ====================

// Получить всех членов семьи
app.get('/api/family', authenticateToken, (req, res) => {
    const userFamily = familyMembers.filter(f => f.userId === req.user.id);
    res.json(userFamily);
});

// Добавить члена семьи
app.post('/api/family', authenticateToken, (req, res) => {
    const { name, relation, birthDate, bio } = req.body;

    const member = {
        id: familyMembers.length + 1,
        userId: req.user.id,
        name,
        relation,
        birthDate,
        bio,
        createdAt: new Date().toISOString()
    };

    familyMembers.push(member);

    res.status(201).json(member);
});

// Обновить члена семьи
app.put('/api/family/:id', authenticateToken, (req, res) => {
    const memberIndex = familyMembers.findIndex(f => f.id === parseInt(req.params.id) && f.userId === req.user.id);

    if (memberIndex === -1) {
        return res.status(404).json({ error: 'Член семьи не найден' });
    }

    familyMembers[memberIndex] = {
        ...familyMembers[memberIndex],
        ...req.body
    };

    res.json(familyMembers[memberIndex]);
});

// Удалить члена семьи
app.delete('/api/family/:id', authenticateToken, (req, res) => {
    const memberIndex = familyMembers.findIndex(f => f.id === parseInt(req.params.id) && f.userId === req.user.id);

    if (memberIndex === -1) {
        return res.status(404).json({ error: 'Член семьи не найден' });
    }

    familyMembers.splice(memberIndex, 1);

    res.json({ message: 'Член семьи удален' });
});

// ==================== СТАТИСТИКА ====================

app.get('/api/stats', authenticateToken, (req, res) => {
    const userMemories = memories.filter(m => m.userId === req.user.id);
    const totalPhotos = userMemories.reduce((sum, m) => sum + (m.photos?.length || 0), 0);
    const userFamily = familyMembers.filter(f => f.userId === req.user.id);

    res.json({
        totalMemories: userMemories.length,
        totalPhotos: totalPhotos,
        familyMembers: userFamily.length,
        categories: {
            family: userMemories.filter(m => m.category === 'family').length,
            travel: userMemories.filter(m => m.category === 'travel').length,
            celebration: userMemories.filter(m => m.category === 'celebration').length,
            achievement: userMemories.filter(m => m.category === 'achievement').length,
            other: userMemories.filter(m => m.category === 'other').length
        }
    });
});

// ==================== ЭКСПОРТ ====================

app.post('/api/export/pdf', authenticateToken, (req, res) => {
    // Здесь будет логика генерации PDF с помощью puppeteer или pdfkit
    res.json({ message: 'PDF генерируется...', status: 'processing' });
});

app.post('/api/export/video', authenticateToken, (req, res) => {
    // Здесь будет логика генерации видео с помощью ffmpeg
    res.json({ message: 'Видео создается...', status: 'processing' });
});

// Обработка ошибок
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Что-то пошло не так!' });
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`Сервер запущен на порту ${PORT}`);
});

module.exports = app;