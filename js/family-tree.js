// Данные семейного дерева
let familyData = {
    members: [],
    rootMemberId: null
};

let currentZoom = 1;
let currentView = 'vertical';

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
    initModals();
    initControls();
    loadFamilyData();
    renderFamilyTree();
    renderMembersList();
});

// Модальные окна
function initModals() {
    const modals = document.querySelectorAll('.modal');
    const closeBtns = document.querySelectorAll('.modal-close');

    document.getElementById('add-member-btn').addEventListener('click', () => {
        updateParentSelect();
        document.getElementById('add-member-modal').classList.add('active');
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

    // Форма добавления
    document.getElementById('add-member-form').addEventListener('submit', handleAddMember);

    // Предпросмотр фото
    document.getElementById('member-photo').addEventListener('change', handlePhotoPreview);
}

// Управление
function initControls() {
    document.getElementById('zoom-in-btn').addEventListener('click', () => {
        currentZoom = Math.min(currentZoom + 0.2, 3);
        updateTreeZoom();
    });

    document.getElementById('zoom-out-btn').addEventListener('click', () => {
        currentZoom = Math.max(currentZoom - 0.2, 0.5);
        updateTreeZoom();
    });

    document.getElementById('reset-zoom-btn').addEventListener('click', () => {
        currentZoom = 1;
        updateTreeZoom();
    });

    document.getElementById('tree-view-select').addEventListener('change', (e) => {
        currentView = e.target.value;
        renderFamilyTree();
    });

    document.getElementById('toggle-sidebar-btn').addEventListener('click', () => {
        const sidebar = document.getElementById('members-sidebar');
        sidebar.classList.toggle('active');
    });

    document.getElementById('close-sidebar-btn').addEventListener('click', () => {
        document.getElementById('members-sidebar').classList.remove('active');
    });

    document.getElementById('search-members-input').addEventListener('input', handleSearchMembers);

    document.getElementById('export-tree-btn').addEventListener('click', exportTree);
}

// Загрузка данных
function loadFamilyData() {
    // Пример данных
    familyData.members = [
        {
            id: 1,
            name: 'Вы',
            gender: 'male',
            relation: 'root',
            birthDate: '1990-05-15',
            birthPlace: 'Астана',
            bio: 'Это вы - корень вашего семейного древа',
            parentId: null,
            isRoot: true
        },
        {
            id: 2,
            name: 'Иван Петров',
            gender: 'male',
            relation: 'father',
            birthDate: '1965-03-20',
            birthPlace: 'Алматы',
            bio: 'Ваш отец',
            parentId: null
        },
        {
            id: 3,
            name: 'Мария Петрова',
            gender: 'female',
            relation: 'mother',
            birthDate: '1968-07-10',
            birthPlace: 'Астана',
            bio: 'Ваша мать',
            parentId: null
        },
        {
            id: 4,
            name: 'Петр Петров',
            gender: 'male',
            relation: 'grandfather',
            birthDate: '1940-01-15',
            deathDate: '2015-05-20',
            birthPlace: 'Караганда',
            bio: 'Дедушка по отцовской линии',
            parentId: null
        },
        {
            id: 5,
            name: 'Анна Петрова',
            gender: 'female',
            relation: 'grandmother',
            birthDate: '1942-08-25',
            birthPlace: 'Павлодар',
            bio: 'Бабушка по отцовской линии',
            parentId: null
        }
    ];
    
    familyData.rootMemberId = 1;
}

// Отрисовка дерева с помощью D3.js
function renderFamilyTree() {
    const container = document.getElementById('family-tree-svg');
    const width = container.clientWidth;
    const height = 800;

    // Очистка
    d3.select('#family-tree-svg').selectAll('*').remove();

    const svg = d3.select('#family-tree-svg')
        .attr('width', width)
        .attr('height', height);

    const g = svg.append('g')
        .attr('transform', `translate(${width / 2}, 50)`);

    // Создание иерархии
    const root = d3.hierarchy(buildTreeHierarchy());

    const treeLayout = currentView === 'horizontal' 
        ? d3.tree().size([height - 100, width - 200])
        : d3.tree().size([width - 100, height - 100]);

    treeLayout(root);

    // Линии связей
    g.selectAll('.tree-link')
        .data(root.links())
        .enter()
        .append('path')
        .attr('class', 'tree-link')
        .attr('d', d3.linkVertical()
            .x(d => d.x)
            .y(d => d.y)
        )
        .style('stroke', '#d1d5db')
        .style('stroke-width', 2)
        .style('fill', 'none');

    // Узлы
    const nodes = g.selectAll('.tree-node')
        .data(root.descendants())
        .enter()
        .append('g')
        .attr('class', 'tree-node')
        .attr('transform', d => `translate(${d.x}, ${d.y})`)
        .style('cursor', 'pointer')
        .on('click', (event, d) => viewMemberDetails(d.data.id));

    // Круги узлов
    nodes.append('circle')
        .attr('r', 30)
        .style('fill', d => getMemberColor(d.data))
        .style('stroke', 'white')
        .style('stroke-width', 3)
        .style('filter', 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))')
        .on('mouseover', function() {
            d3.select(this).transition().duration(200).attr('r', 35);
        })
        .on('mouseout', function() {
            d3.select(this).transition().duration(200).attr('r', 30);
        });

    // Инициалы
    nodes.append('text')
        .attr('text-anchor', 'middle')
        .attr('dy', 5)
        .style('fill', 'white')
        .style('font-weight', 'bold')
        .style('font-size', '14px')
        .style('pointer-events', 'none')
        .text(d => getInitials(d.data.name));

    // Имена
    nodes.append('text')
        .attr('text-anchor', 'middle')
        .attr('dy', 50)
        .style('font-size', '12px')
        .style('font-weight', '500')
        .style('pointer-events', 'none')
        .text(d => d.data.name);

    updateTreeZoom();
}

// Построение иерархии дерева
function buildTreeHierarchy() {
    const root = familyData.members.find(m => m.isRoot);
    if (!root) return { name: 'Нет данных', children: [] };

    function buildNode(member) {
        const children = familyData.members.filter(m => m.parentId === member.id);
        return {
            ...member,
            children: children.length > 0 ? children.map(buildNode) : undefined
        };
    }

    return buildNode(root);
}

// Цвет узла
function getMemberColor(member) {
    if (member.isRoot) return '#fbbf24'; // Золотой для корня
    return member.gender === 'male' ? '#60a5fa' : '#f472b6';
}

// Инициалы
function getInitials(name) {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
}

// Масштабирование
function updateTreeZoom() {
    const svg = d3.select('#family-tree-svg g');
    svg.transition().duration(300)
        .attr('transform', `translate(${document.getElementById('family-tree-svg').clientWidth / 2}, 50) scale(${currentZoom})`);
}

// Список членов семьи
function renderMembersList() {
    const list = document.getElementById('members-list');
    
    list.innerHTML = familyData.members.map(member => `
        <div class="member-item" onclick="viewMemberDetails(${member.id})">
            <div class="member-avatar ${member.gender} ${member.isRoot ? 'root' : ''}">
                ${getInitials(member.name)}
            </div>
            <div class="member-info">
                <h4>${member.name}</h4>
                <p>${getRelationLabel(member.relation)}</p>
            </div>
        </div>
    `).join('');

    document.getElementById('total-members-count').textContent = familyData.members.length;
    document.getElementById('generations-count').textContent = calculateGenerations();
}

// Поиск членов
function handleSearchMembers(e) {
    const query = e.target.value.toLowerCase();
    const items = document.querySelectorAll('.member-item');
    
    items.forEach(item => {
        const name = item.querySelector('h4').textContent.toLowerCase();
        item.style.display = name.includes(query) ? 'flex' : 'none';
    });
}

// Добавление члена семьи
function handleAddMember(e) {
    e.preventDefault();

    const photoInput = document.getElementById('member-photo');
    let photoUrl = null;

    if (photoInput.files.length > 0) {
        photoUrl = URL.createObjectURL(photoInput.files[0]);
    }

    const newMember = {
        id: familyData.members.length + 1,
        name: document.getElementById('member-name').value,
        gender: document.getElementById('member-gender').value,
        relation: document.getElementById('member-relation').value,
        birthDate: document.getElementById('member-birthdate').value,
        deathDate: document.getElementById('member-deathdate').value || null,
        birthPlace: document.getElementById('member-birthplace').value,
        bio: document.getElementById('member-bio').value,
        parentId: parseInt(document.getElementById('member-parent').value) || null,
        photoUrl: photoUrl,
        isRoot: false
    };

    familyData.members.push(newMember);

    // Закрытие модального окна
    document.getElementById('add-member-modal').classList.remove('active');
    document.getElementById('add-member-form').reset();
    document.getElementById('photo-preview-member').innerHTML = '';

    // Обновление интерфейса
    renderFamilyTree();
    renderMembersList();
    
    showNotification(`${newMember.name} добавлен(а) в семейное древо`, 'success');
}

// Обновление выпадающего списка родителей
function updateParentSelect() {
    const select = document.getElementById('member-parent');
    select.innerHTML = '<option value="">Не указан</option>';
    
    familyData.members.forEach(member => {
        const option = document.createElement('option');
        option.value = member.id;
        option.textContent = `${member.name} (${getRelationLabel(member.relation)})`;
        select.appendChild(option);
    });
}

// Предпросмотр фото
function handlePhotoPreview(e) {
    const file = e.target.files[0];
    const preview = document.getElementById('photo-preview-member');
    
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
        };
        reader.readAsDataURL(file);
    }
}

// Просмотр деталей члена семьи
function viewMemberDetails(id) {
    const member = familyData.members.find(m => m.id === id);
    if (!member) return;

    const modal = document.getElementById('view-member-modal');
    const details = document.getElementById('member-details');

    const parent = member.parentId 
        ? familyData.members.find(m => m.id === member.parentId) 
        : null;

    const children = familyData.members.filter(m => m.parentId === member.id);

    details.innerHTML = `
        <div class="member-details-container">
            <div class="member-header">
                ${member.photoUrl 
                    ? `<img src="${member.photoUrl}" class="member-photo-large" alt="${member.name}">` 
                    : `<div class="member-avatar ${member.gender} ${member.isRoot ? 'root' : ''}" style="width: 150px; height: 150px; font-size: 3rem;">
                        ${getInitials(member.name)}
                    </div>`
                }
                <div class="member-main-info">
                    <h2>${member.name}</h2>
                    <p style="font-size: 1.1rem; color: #6b7280; margin-bottom: 1rem;">
                        ${getRelationLabel(member.relation)}
                    </p>
                    
                    <div class="info-grid">
                        <div class="info-item">
                            <label>Дата рождения</label>
                            <strong>${member.birthDate ? formatDate(member.birthDate) : 'Не указана'}</strong>
                        </div>
                        ${member.deathDate ? `
                        <div class="info-item">
                            <label>Дата смерти</label>
                            <strong>${formatDate(member.deathDate)}</strong>
                        </div>
                        ` : ''}
                        <div class="info-item">
                            <label>Место рождения</label>
                            <strong>${member.birthPlace || 'Не указано'}</strong>
                        </div>
                        <div class="info-item">
                            <label>Возраст</label>
                            <strong>${calculateAge(member.birthDate, member.deathDate)} лет</strong>
                        </div>
                    </div>
                </div>
            </div>

            ${member.bio ? `
            <div class="member-bio">
                <h3 style="margin-bottom: 1rem; color: #8b5cf6;">Биография</h3>
                <p style="line-height: 1.8;">${member.bio}</p>
            </div>
            ` : ''}

            ${parent ? `
            <div class="info-item">
                <label>Родитель</label>
                <strong>${parent.name}</strong>
            </div>
            ` : ''}

            ${children.length > 0 ? `
            <div class="info-item">
                <label>Дети</label>
                <strong>${children.map(c => c.name).join(', ')}</strong>
            </div>
            ` : ''}

            <div class="member-actions">
                <button class="btn-primary" onclick="editMember(${member.id})">
                    ✏️ Редактировать
                </button>
                <button class="btn-secondary" onclick="deleteMember(${member.id})">
                    🗑️ Удалить
                </button>
            </div>
        </div>
    `;

    modal.classList.add('active');
}

// Редактирование члена
function editMember(id) {
    showNotification('Функция редактирования в разработке', 'success');
}

// Удаление члена
function deleteMember(id) {
    if (confirm('Вы уверены, что хотите удалить этого члена семьи?')) {
        familyData.members = familyData.members.filter(m => m.id !== id);
        
        document.getElementById('view-member-modal').classList.remove('active');
        renderFamilyTree();
        renderMembersList();
        
        showNotification('Член семьи удален', 'success');
    }
}

// Экспорт дерева
function exportTree() {
    showNotification('Экспорт дерева в PDF... (функция в разработке)', 'success');
}

// Вспомогательные функции
function getRelationLabel(relation) {
    const labels = {
        root: 'Вы',
        father: 'Отец',
        mother: 'Мать',
        grandfather: 'Дедушка',
        grandmother: 'Бабушка',
        son: 'Сын',
        daughter: 'Дочь',
        grandson: 'Внук',
        granddaughter: 'Внучка',
        brother: 'Брат',
        sister: 'Сестра',
        spouse: 'Супруг(а)'
    };
    return labels[relation] || relation;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function calculateAge(birthDate, deathDate) {
    const birth = new Date(birthDate);
    const end = deathDate ? new Date(deathDate) : new Date();
    return Math.floor((end - birth) / (365.25 * 24 * 60 * 60 * 1000));
}

function calculateGenerations() {
    let maxDepth = 0;
    
    function getDepth(member, depth = 0) {
        maxDepth = Math.max(maxDepth, depth);
        const children = familyData.members.filter(m => m.parentId === member.id);
        children.forEach(child => getDepth(child, depth + 1));
    }
    
    const root = familyData.members.find(m => m.isRoot);
    if (root) getDepth(root);
    
    return maxDepth + 1;
}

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