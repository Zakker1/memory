// Данные (в реальном приложении будут из API)
let adminData = {
    users: [],
    memories: [],
    families: [],
    media: []
};

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initModals();
    loadAdminData();
    renderDashboard();
});

// Навигация
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.content-section');
    const menuToggle = document.getElementById('menu-toggle');
    const sidebar = document.querySelector('.sidebar');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const targetSection = item.dataset.section;

            // Обновление активных элементов
            navItems.forEach(nav => nav.classList.remove('active'));
            sections.forEach(section => section.classList.remove('active'));

            item.classList.add('active');
            document.getElementById(`${targetSection}-section`).classList.add('active');
            document.getElementById('page-title').textContent = item.textContent.trim();

            // Загрузка данных для секции
            loadSectionData(targetSection);
        });
    });

    // Мобильное меню
    menuToggle?.addEventListener('click', () => {
        sidebar.classList.toggle('active');
    });

    // Выход
    document.getElementById('admin-logout').addEventListener('click', () => {
        if (confirm('Вы уверены, что хотите выйти?')) {
            window.location.href = 'index.html';
        }
    });
}

// Модальные окна
function initModals() {
    const modals = document.querySelectorAll('.modal');
    const closeBtns = document.querySelectorAll('.modal-close');

    document.getElementById('add-user-btn')?.addEventListener('click', () => {
        document.getElementById('add-user-modal').classList.add('active');
    });

    closeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            modals.forEach(modal => modal.classList.remove('active'));
        });
    });

    modals.forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
}

// Загрузка данных админки
function loadAdminData() {
    // Тестовые данные
    adminData.users = [
        {
            id: 1,
            name: 'Иван Петров',
            email: 'ivan@example.com',
            registeredAt: '2024-01-15',
            memoriesCount: 25,
            status: 'active'
        },
        {
            id: 2,
            name: 'Мария Сидорова',
            email: 'maria@example.com',
            registeredAt: '2024-02-20',
            memoriesCount: 18,
            status: 'active'
        },
        {
            id: 3,
            name: 'Петр Иванов',
            email: 'petr@example.com',
            registeredAt: '2024-03-10',
            memoriesCount: 8,
            status: 'inactive'
        }
    ];

    adminData.memories = [
        {
            id: 1,
            title: 'Летний отпуск',
            user: 'Иван Петров',
            category: 'travel',
            date: '2024-07-15',
            photos: 12
        },
        {
            id: 2,
            title: 'День рождения',
            user: 'Мария Сидорова',
            category: 'celebration',
            date: '2024-08-20',
            photos: 25
        }
    ];

    adminData.families = [
        {
            id: 1,
            name: 'Семья Петровых',
            members: 8,
            owner: 'Иван Петров',
            createdAt: '2024-01-15'
        },
        {
            id: 2,
            name: 'Семья Сидоровых',
            members: 12,
            owner: 'Мария Сидорова',
            createdAt: '2024-02-20'
        }
    ];

    adminData.media = Array.from({ length: 10 }, (_, i) => ({
        id: i + 1,
        url: `https://picsum.photos/200?random=${i}`,
        type: 'image',
        size: Math.floor(Math.random() * 5000) + 500
    }));
}

// Отображение дашборда
function renderDashboard() {
    document.getElementById('total-users').textContent = adminData.users.length;
    document.getElementById('total-memories-admin').textContent = adminData.memories.reduce((sum, m) => sum + m.photos, 0);
    document.getElementById('total-families').textContent = adminData.families.length;
    
    const totalSize = adminData.media.reduce((sum, m) => sum + m.size, 0);
    document.getElementById('storage-used').textContent = (totalSize / 1024).toFixed(2) + ' GB';

    renderActivityList();
}

// Активность
function renderActivityList() {
    const activities = [
        { user: 'Иван Петров', action: 'создал воспоминание', time: '5 минут назад' },
        { user: 'Мария Сидорова', action: 'загрузила фото', time: '15 минут назад' },
        { user: 'Петр Иванов', action: 'обновил профиль', time: '1 час назад' },
        { user: 'Анна Смирнова', action: 'добавила члена семьи', time: '2 часа назад' }
    ];

    const list = document.getElementById('activity-list');
    list.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div>
                <strong>${activity.user}</strong> ${activity.action}
            </div>
            <span style="color: #6b7280; font-size: 0.9rem;">${activity.time}</span>
        </div>
    `).join('');
}

// Загрузка данных для секции
function loadSectionData(section) {
    switch(section) {
        case 'users':
            renderUsersTable();
            break;
        case 'memories':
            renderAdminMemories();
            break;
        case 'families':
            renderFamiliesList();
            break;
        case 'media':
            renderMediaGrid();
            break;
    }
}

// Таблица пользователей
function renderUsersTable() {
    const tbody = document.getElementById('users-table-body');
    
    tbody.innerHTML = adminData.users.map(user => `
        <tr>
            <td>${user.id}</td>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${formatDate(user.registeredAt)}</td>
            <td>${user.memoriesCount}</td>
            <td>
                <span class="status-badge ${user.status}">
                    ${user.status === 'active' ? 'Активен' : 'Неактивен'}
                </span>
            </td>
            <td>
                <button class="action-btn edit" onclick="editUser(${user.id})">✏️</button>
                <button class="action-btn delete" onclick="deleteUser(${user.id})">🗑️</button>
            </td>
        </tr>
    `).join('');
}

// Воспоминания админа
function renderAdminMemories() {
    const grid = document.getElementById('admin-memories-grid');
    
    grid.innerHTML = adminData.memories.map(memory => `
        <div class="admin-memory-card">
            <img src="https://picsum.photos/300/200?random=${memory.id}" alt="${memory.title}">
            <div class="content">
                <h3>${memory.title}</h3>
                <p style="color: #6b7280; margin: 0.5rem 0;">
                    Пользователь: ${memory.user}
                </p>
                <p style="color: #6b7280;">
                    📅 ${formatDate(memory.date)} | 📷 ${memory.photos} фото
                </p>
                <div style="margin-top: 1rem; display: flex; gap: 0.5rem;">
                    <button class="action-btn edit">Просмотр</button>
                    <button class="action-btn delete">Удалить</button>
                </div>
            </div>
        </div>
    `).join('');
}

// Список семей
function renderFamiliesList() {
    const list = document.getElementById('families-list');
    
    list.innerHTML = adminData.families.map(family => `
        <div class="family-card">
            <h3>🌳 ${family.name}</h3>
            <p style="color: #6b7280; margin: 1rem 0;">
                Владелец: ${family.owner}<br>
                Членов: ${family.members}<br>
                Создано: ${formatDate(family.createdAt)}
            </p>
            <div style="display: flex; gap: 0.5rem;">
                <button class="btn-primary" onclick="viewFamilyTree(${family.id})">
                    Посмотреть древо
                </button>
                <button class="btn-secondary">Управление</button>
            </div>
        </div>
    `).join('');
}

// Сетка медиа
function renderMediaGrid() {
    const grid = document.getElementById('media-grid');
    
    grid.innerHTML = adminData.media.map(media => `
        <div class="media-item" onclick="viewMedia(${media.id})">
            <img src="${media.url}" alt="Media ${media.id}">
        </div>
    `).join('');

    document.getElementById('total-files').textContent = adminData.media.length;
    const totalSize = adminData.media.reduce((sum, m) => sum + m.size, 0);
    document.getElementById('total-size').textContent = (totalSize / 1024).toFixed(2);
}

// Действия
function editUser(id) {
    const user = adminData.users.find(u => u.id === id);
    alert(`Редактирование пользователя: ${user.name}`);
}

function deleteUser(id) {
    if (confirm('Удалить пользователя?')) {
        adminData.users = adminData.users.filter(u => u.id !== id);
        renderUsersTable();
        showNotification('Пользователь удален', 'success');
    }
}

function viewFamilyTree(id) {
    alert(`Просмотр генеалогического древа семьи ${id}`);
}

function viewMedia(id) {
    alert(`Просмотр медиафайла ${id}`);
}

// Уведомления
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : '#ef4444'};
        color: white;
        padding: 1rem 2rem;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 3000;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Форматирование даты
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Фильтры и поиск
document.getElementById('user-filter')?.addEventListener('change', (e) => {
    const filter = e.target.value;
    if (filter === 'all') {
        renderUsersTable();
    } else {
        const filtered = adminData.users.filter(u => u.status === filter);
        const tbody = document.getElementById('users-table-body');
        tbody.innerHTML = filtered.map(user => `
            <tr>
                <td>${user.id}</td>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td>${formatDate(user.registeredAt)}</td>
                <td>${user.memoriesCount}</td>
                <td>
                    <span class="status-badge ${user.status}">
                        ${user.status === 'active' ? 'Активен' : 'Неактивен'}
                    </span>
                </td>
                <td>
                    <button class="action-btn edit" onclick="editUser(${user.id})">✏️</button>
                    <button class="action-btn delete" onclick="deleteUser(${user.id})">🗑️</button>
                </td>
            </tr>
        `).join('');
    }
});

document.getElementById('user-search')?.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    const filtered = adminData.users.filter(u => 
        u.name.toLowerCase().includes(query) || 
        u.email.toLowerCase().includes(query)
    );
    
    const tbody = document.getElementById('users-table-body');
    tbody.innerHTML = filtered.map(user => `
        <tr>
            <td>${user.id}</td>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${formatDate(user.registeredAt)}</td>
            <td>${user.memoriesCount}</td>
            <td>
                <span class="status-badge ${user.status}">
                    ${user.status === 'active' ? 'Активен' : 'Неактивен'}
                </span>
            </td>
            <td>
                <button class="action-btn edit" onclick="editUser(${user.id})">✏️</button>
                <button class="action-btn delete" onclick="deleteUser(${user.id})">🗑️</button>
            </td>
        </tr>
    `).join('');
});