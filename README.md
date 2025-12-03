# 📖 Платформа семейных воспоминаний

Веб-платформа для хранения, организации и совместного использования семейных воспоминаний с поддержкой фото, видео, генеалогического древа и экспорта в различные форматы.

## 🌟 Возможности

- ✅ Создание и хранение воспоминаний с фото/видео
- ✅ Семейное генеалогическое древо
- ✅ Совместное редактирование для членов семьи
- ✅ Умный поиск по тексту, тегам, датам и местам
- ✅ Экспорт в PDF-альбомы и видео-слайдшоу
- ✅ Напоминания о памятных датах
- ✅ OCR распознавание текста с изображений
- ✅ Комментарии и лайки

## 🚀 Быстрый старт

### Требования

- Node.js 18+
- PostgreSQL 15+
- Redis 7+
- Docker и Docker Compose (опционально)

### Установка с Docker

1. Клонируйте репозиторий:
```bash
git clone https://github.com/yourusername/family-memories.git
cd family-memories
```

2. Создайте файл `.env` на основе `.env.example`:
```bash
cp .env.example .env
```

3. Отредактируйте `.env` и укажите свои настройки

4. Запустите проект:
```bash
docker-compose up -d
```

5. Откройте браузер: `http://localhost`

### Установка без Docker

1. Клонируйте репозиторий:
```bash
git clone https://github.com/yourusername/family-memories.git
cd family-memories
```

2. Установите зависимости:
```bash
npm install
```

3. Создайте базу данных:
```bash
createdb family_memories
psql family_memories < database.sql
```

4. Создайте файл `.env`:
```bash
cp .env.example .env
```

5. Запустите Redis:
```bash
redis-server
```

6. Запустите приложение:
```bash
npm run dev
```

7. Откройте браузер: `http://localhost:3000`

## 📁 Структура проекта

```
family-memories/
├── public/              # Статические файлы (HTML, CSS, JS)
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── server.js           # Backend API
├── database.sql        # SQL схема
├── uploads/            # Загруженные файлы
├── logs/              # Логи приложения
├── package.json       # Зависимости Node.js
├── docker-compose.yml # Docker конфигурация
├── Dockerfile         # Docker образ
├── nginx.conf         # Nginx конфигурация
├── .env.example       # Пример переменных окружения
└── README.md          # Документация
```

## 🔧 Конфигурация

### Переменные окружения

Основные переменные в файле `.env`:

```env
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_NAME=family_memories
JWT_SECRET=your-secret-key
```

### База данных

Выполните миграции:
```bash
npm run migrate
```

Заполните тестовыми данными:
```bash
npm run seed
```

## 📚 API Документация

### Аутентификация

#### Регистрация
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "Имя Пользователя"
}
```

#### Вход
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### Воспоминания

#### Получить все воспоминания
```http
GET /api/memories
Authorization: Bearer YOUR_TOKEN
```

#### Создать воспоминание
```http
POST /api/memories
Authorization: Bearer YOUR_TOKEN
Content-Type: multipart/form-data

{
  "title": "Летний отпуск",
  "date": "2024-07-15",
  "location": "Алматы",
  "category": "travel",
  "description": "Описание...",
  "tags": ["лето", "путешествие"],
  "photos": [file1, file2]
}
```

#### Обновить воспоминание
```http
PUT /api/memories/:id
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "title": "Обновленный заголовок"
}
```

#### Удалить воспоминание
```http
DELETE /api/memories/:id
Authorization: Bearer YOUR_TOKEN
```

### Семья

#### Получить членов семьи
```http
GET /api/family
Authorization: Bearer YOUR_TOKEN
```

#### Добавить члена семьи
```http
POST /api/family
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "name": "Бабушка Мария",
  "relation": "Бабушка",
  "birthDate": "1945-05-09"
}
```

## 🧪 Тестирование

Запуск тестов:
```bash
npm test
```

Запуск с покрытием:
```bash
npm run test:coverage
```

## 🚢 Деплой

### Heroku

1. Установите Heroku CLI
2. Войдите: `heroku login`
3. Создайте приложение: `heroku create family-memories-app`
4. Добавьте PostgreSQL: `heroku addons:create heroku-postgresql:hobby-dev`
5. Добавьте Redis: `heroku addons:create heroku-redis:hobby-dev`
6. Установите переменные: `heroku config:set JWT_SECRET=your-secret`
7. Деплой: `git push heroku main`

### VPS (Ubuntu/Debian)

```bash
# Установка зависимостей
sudo apt update
sudo apt install nginx postgresql redis-server nodejs npm

# Клонирование проекта
git clone https://github.com/yourusername/family-memories.git
cd family-memories

# Установка
npm install --production

# Настройка systemd сервиса
sudo nano /etc/systemd/system/family-memories.service

# Запуск
sudo systemctl start family-memories
sudo systemctl enable family-memories
```

## 🔒 Безопасность

- Используйте HTTPS в продакшене
- Регулярно обновляйте зависимости
- Используйте сильные пароли и JWT секреты
- Настройте rate limiting
- Регулярно делайте бэкапы базы данных

## 📝 Roadmap

- [ ] Мобильное приложение (React Native)
- [ ] AI-распознавание лиц на фото
- [ ] Автоматическая генерация историй с помощью AI
- [ ] Интеграция с социальными сетями
- [ ] Мультиязычная поддержка
- [ ] Темная тема
- [ ] Офлайн режим (PWA)

## 🤝 Вклад в проект

1. Fork проекта
2. Создайте feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit изменения (`git commit -m 'Add some AmazingFeature'`)
4. Push в branch (`git push origin feature/AmazingFeature`)
5. Откройте Pull Request

## 📄 Лицензия

MIT License - см. файл [LICENSE](LICENSE)

## 👥 Авторы

- Ваше Имя - [@yourhandle](https://twitter.com/yourhandle)

## 🙏 Благодарности

- Express.js за отличный фреймворк
- PostgreSQL за надежную базу данных
- Всем контрибьюторам проекта

## 📧 Контакты

Email: support@familymemories.com  
Website: https://familymemories.com  
GitHub: https://github.com/yourusername/family-memories