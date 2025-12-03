// Хранилище данных (в реальном проекте это будет API)
let memories = [];
let familyMembers = [];
let currentFilter = 'all';
let photoFiles = [];

// Инициализация приложения
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initMemoryForm();
    loadSampleData();
    renderMemories();
    renderProfile();
    renderFamilyMembers();
});

// Навигация между страницами
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const pages = document.querySelectorAll('.page');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetPage = link.dataset.page;

            // Убираем активный класс со всех ссылок и страниц
            navLinks.forEach(l => l.classList.remove('active'));
            pages.forEach(p => p.classList.remove('active'));

            // Добавляем активный класс к выбранной ссылке и странице
            link.classList.add('active');
            document.getElementById(`${targetPage}-page`).classList.add('active');
        });
    });
}

// Инициализация формы воспоминания
function initMemoryForm() {
    const form = document.getElementById('memory-form');
    const photoInput = document.getElementById('memory-photos');
    const clearBtn = document.getElementById('clear-form');

    // Обработка загрузки фото
    photoInput.addEventListener('change', handlePhotoUpload);

    // Отправка формы
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        saveMemory();
    });

    // Очистка формы
    clearBtn.addEventListener('click', () => {
        form.reset();
        photoFiles = [];
        document.getElementById('photo-preview').innerHTML = '';
        showNotification('Форма очищена', 'success');
    });

    // Поиск
    document.getElementById('search-btn').addEventListener('click', handleSearch);
    document.getElementById('search-input').addEventListener('keyup', (e) => {
        if (e.key === 'Enter') handleSearch();
    });

    // Фильтры
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderMemories();
        });
    });

    // Кнопки экспорта
    document.getElementById('export-pdf')?.addEventListener('click', exportToPDF);
    document.getElementById('export-video')?.addEventListener('click', createVideo);
}

// Обработка загрузки фото
function handlePhotoUpload(e) {
    const files = Array.from(e.target.files);
    const preview = document.getElementById('photo-preview');
    
    files.forEach(file => {
        if (file.type.startsWith('image/')) {
            photoFiles.push(file);
            
            const reader = new FileReader();
            reader.onload = (e) => {
                const previewItem = document.createElement('div');
                previewItem.className = 'preview-item';
                previewItem.innerHTML = `
                    <img src="${e.target.result}" alt="Preview">
                    <button onclick="removePhoto(${photoFiles.length - 1})">×</button>
                `;
                preview.appendChild(previewItem);
            };
            reader.readAsDataURL(file);
        }
    });
}

// Удаление фото из предпросмотра
function removePhoto(index) {
    photoFiles.splice(index, 1);
    const preview = document.getElementById('photo-preview');
    preview.children[index].remove();
}

// Сохранение воспоминания
function saveMemory() {
    const memory = {
        id: Date.now(),
        title: document.getElementById('memory-title').value,
        date: document.getElementById('memory-date').value,
        location: document.getElementById('memory-location').value,
        category: document.getElementById('memory-category').value,
        description: document.getElementById('memory-description').value,
        tags: document.getElementById('memory-tags').value.split(',').map(t => t.trim()),
        photos: photoFiles.map(file => URL.createObjectURL(file)),
        createdAt: new Date().toISOString()
    };

    memories.unshift(memory);
    
    // Очистка формы
    document.getElementById('memory-form').reset();
    photoFiles = [];
    document.getElementById('photo-preview').innerHTML = '';

    // Переход на страницу ленты
    document.querySelector('[data-page="timeline"]').click();
    
    renderMemories();
    renderProfile();
    showNotification('Воспоминание сохранено!', 'success');
}

// Отображение воспоминаний
function renderMemories() {
    const grid = document.getElementById('memories-grid');
    const filteredMemories = currentFilter === 'all' 
        ? memories 
        : memories.filter(m => m.category === currentFilter);

    if (filteredMemories.length === 0) {
        grid.innerHTML = '<p style="text-align: center; color: #636e72; grid-column: 1/-1;">Пока нет воспоминаний. Создайте свое первое воспоминание!</p>';
        return;
    }

    grid.innerHTML = filteredMemories.map(memory => `
        <div class="memory-card" onclick="openMemory(${memory.id})">
            ${memory.photos && memory.photos.length > 0 
                ? `<img src="${memory.photos[0]}" alt="${memory.title}" class="memory-image">` 
                : '<div class="memory-image" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);"></div>'}
            <div class="memory-content">
                <div class="memory-header">
                    <h3 class="memory-title">${memory.title}</h3>
                    <span class="memory-category">${getCategoryLabel(memory.category)}</span>
                </div>
                <p class="memory-date">📅 ${formatDate(memory.date)}</p>
                ${memory.location ? `<p class="memory-location">📍 ${memory.location}</p>` : ''}
                <p class="memory-description">${memory.description}</p>
                ${memory.tags && memory.tags.length > 0 
                    ? `<div class="memory-tags">
                        ${memory.tags.map(tag => `<span class="tag">#${tag}</span>`).join('')}
                    </div>` 
                    : ''}
            </div>
        </div>
    `).join('');
}

// Открытие воспоминания в модальном окне
function openMemory(id) {
    const memory = memories.find(m => m.id === id);
    if (!memory) return;

    const modal = document.getElementById('memory-modal');
    const modalBody = document.getElementById('modal-body');

    modalBody.innerHTML = `
        <h2>${memory.title}</h2>
        <p style="color: #636e72; margin-bottom: 1rem;">
            📅 ${formatDate(memory.date)} 
            ${memory.location ? `| 📍 ${memory.location}` : ''}
        </p>
        
        ${memory.photos && memory.photos.length > 0 
            ? `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 1rem;">
                ${memory.photos.map(photo => `<img src="${photo}" style="width: 100%; border-radius: 8px;">`).join('')}
            </div>` 
            : ''}
        
        <p style="line-height: 1.8; margin-bottom: 1rem;">${memory.description}</p>
        
        ${memory.tags && memory.tags.length > 0 
            ? `<div class="memory-tags">
                ${memory.tags.map(tag => `<span class="tag">#${tag}</span>`).join('')}
            </div>` 
            : ''}
    `;

    modal.classList.add('active');

    // Закрытие модального окна
    const closeBtn = document.querySelector('.modal-close');
    closeBtn.onclick = () => modal.classList.remove('active');
    modal.onclick = (e) => {
        if (e.target === modal) modal.classList.remove('active');
    };
}

// Поиск воспоминаний
function handleSearch() {
    const query = document.getElementById('search-input').value.toLowerCase();
    const grid = document.getElementById('memories-grid');

    if (!query) {
        renderMemories();
        return;
    }

    const results = memories.filter(m => 
        m.title.toLowerCase().includes(query) ||
        m.description.toLowerCase().includes(query) ||
        m.location.toLowerCase().includes(query) ||
        m.tags.some(tag => tag.toLowerCase().includes(query))
    );

    if (results.length === 0) {
        grid.innerHTML = '<p style="text-align: center; color: #636e72;">Ничего не найдено</p>';
        return;
    }

    grid.innerHTML = results.map(memory => `
        <div class="memory-card" onclick="openMemory(${memory.id})">
            ${memory.photos && memory.photos.length > 0 
                ? `<img src="${memory.photos[0]}" alt="${memory.title}" class="memory-image">` 
                : '<div class="memory-image" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);"></div>'}
            <div class="memory-content">
                <div class="memory-header">
                    <h3 class="memory-title">${memory.title}</h3>
                    <span class="memory-category">${getCategoryLabel(memory.category)}</span>
                </div>
                <p class="memory-date">📅 ${formatDate(memory.date)}</p>
                ${memory.location ? `<p class="memory-location">📍 ${memory.location}</p>` : ''}
                <p class="memory-description">${memory.description}</p>
            </div>
        </div>
    `).join('');
}

// Отображение профиля
function renderProfile() {
    document.getElementById('total-memories').textContent = memories.length;
    document.getElementById('total-photos').textContent = 
        memories.reduce((sum, m) => sum + (m.photos?.length || 0), 0);
    document.getElementById('family-members-count').textContent = familyMembers.length;
}

// Отображение членов семьи
function renderFamilyMembers() {
    const list = document.getElementById('members-list');
    
    if (familyMembers.length === 0) {
        list.innerHTML = '<p style="text-align: center; color: #636e72;">Добавьте членов семьи</p>';
        return;
    }

    list.innerHTML = familyMembers.map(member => `
        <div class="member-card">
            <div class="member-avatar">${member.name.charAt(0)}</div>
            <h4>${member.name}</h4>
            <p style="color: #636e72; font-size: 0.9rem;">${member.relation}</p>
        </div>
    `).join('');
}

// Экспорт в PDF
function exportToPDF() {
    showNotification('Генерация PDF... (функция в разработке)', 'success');
    // Здесь будет интеграция с библиотекой для генерации PDF
    console.log('Экспорт воспоминаний в PDF:', memories);
}

// Создание видео
function createVideo() {
    showNotification('Создание видео... (функция в разработке)', 'success');
    // Здесь будет интеграция с библиотекой для создания видео
    console.log('Создание видео из воспоминаний:', memories);
}

// Уведомления
function showNotification(message, type = 'success') {
    const container = document.getElementById('notifications');
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;

    container.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Вспомогательные функции
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

function getCategoryLabel(category) {
    const labels = {
        family: '👨‍👩‍👧‍👦 Семья',
        travel: '✈️ Путешествия',
        celebration: '🎉 Праздники',
        achievement: '🏆 Достижения',
        other: '📌 Другое'
    };
    return labels[category] || category;
}

// Загрузка примерных данных
function loadSampleData() {
    memories = [
        {
            id: 1,
            title: 'Летний отпуск в горах',
            date: '2024-07-15',
            location: 'Алматы, Казахстан',
            category: 'travel',
            description: 'Незабываемое путешествие в горы. Чистый воздух, красивые пейзажи и время, проведенное с семьей. Мы поднялись на высоту 3000 метров и увидели потрясающий рассвет.',
            tags: ['горы', 'природа', 'семья'],
            photos: [],
            createdAt: '2024-07-20T10:00:00Z'
        },
        {
            id: 2,
            title: 'День рождения бабушки',
            date: '2024-09-05',
            location: 'Астана',
            category: 'celebration',
            description: 'Отметили 80-летие бабушки. Собралась вся семья, было много смеха, воспоминаний и вкусного торта!',
            tags: ['семья', 'праздник', 'бабушка'],
            photos: [],
            createdAt: '2024-09-06T15:30:00Z'
        }
    ];

    familyMembers = [
        { id: 1, name: 'Мама', relation: 'Мать' },
        { id: 2, name: 'Папа', relation: 'Отец' },
        { id: 3, name: 'Бабушка Анна', relation: 'Бабушка' },
        { id: 4, name: 'Дедушка Иван', relation: 'Дедушка' }
    ];
}