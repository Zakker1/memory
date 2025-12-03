-- Создание базы данных
CREATE DATABASE family_memories;

-- Подключение к базе данных
\c family_memories;

-- Расширения
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- Для полнотекстового поиска

-- ==================== ТАБЛИЦЫ ====================

-- Пользователи
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    avatar_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Семьи/группы
CREATE TABLE families (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_by INTEGER REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Членство в семье
CREATE TABLE family_memberships (
    id SERIAL PRIMARY KEY,
    family_id INTEGER REFERENCES families(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) DEFAULT 'member', -- admin, editor, member, viewer
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(family_id, user_id)
);

-- Члены семьи (для генеалогического древа)
CREATE TABLE family_members (
    id SERIAL PRIMARY KEY,
    family_id INTEGER REFERENCES families(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    relation VARCHAR(100), -- мать, отец, сын, дочь и т.д.
    birth_date DATE,
    death_date DATE,
    bio TEXT,
    avatar_url TEXT,
    parent_id INTEGER REFERENCES family_members(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Воспоминания
CREATE TABLE memories (
    id SERIAL PRIMARY KEY,
    family_id INTEGER REFERENCES families(id) ON DELETE CASCADE,
    created_by INTEGER REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(500) NOT NULL,
    description TEXT,
    memory_date DATE NOT NULL,
    location VARCHAR(255),
    category VARCHAR(100), -- family, travel, celebration, achievement, other
    is_public BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Медиафайлы
CREATE TABLE media (
    id SERIAL PRIMARY KEY,
    memory_id INTEGER REFERENCES memories(id) ON DELETE CASCADE,
    file_url TEXT NOT NULL,
    file_type VARCHAR(50), -- image, video, audio
    mime_type VARCHAR(100),
    file_size INTEGER,
    thumbnail_url TEXT,
    uploaded_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Теги
CREATE TABLE tags (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Связь воспоминаний и тегов
CREATE TABLE memory_tags (
    memory_id INTEGER REFERENCES memories(id) ON DELETE CASCADE,
    tag_id INTEGER REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (memory_id, tag_id)
);

-- Комментарии к воспоминаниям
CREATE TABLE comments (
    id SERIAL PRIMARY KEY,
    memory_id INTEGER REFERENCES memories(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    comment TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Лайки
CREATE TABLE likes (
    id SERIAL PRIMARY KEY,
    memory_id INTEGER REFERENCES memories(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(memory_id, user_id)
);

-- Напоминания
CREATE TABLE reminders (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    memory_id INTEGER REFERENCES memories(id) ON DELETE CASCADE,
    reminder_date DATE NOT NULL,
    reminder_type VARCHAR(50), -- anniversary, birthday, custom
    is_sent BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Шаблоны воспоминаний
CREATE TABLE memory_templates (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    structure JSONB, -- JSON структура полей
    category VARCHAR(100),
    is_public BOOLEAN DEFAULT TRUE,
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- История изменений воспоминаний
CREATE TABLE memory_history (
    id SERIAL PRIMARY KEY,
    memory_id INTEGER REFERENCES memories(id) ON DELETE CASCADE,
    changed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    changes JSONB, -- JSON с изменениями
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Экспорты (PDF, видео)
CREATE TABLE exports (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    export_type VARCHAR(50), -- pdf, video
    status VARCHAR(50) DEFAULT 'processing', -- processing, completed, failed
    file_url TEXT,
    settings JSONB, -- Настройки экспорта
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

-- ==================== ИНДЕКСЫ ====================

-- Индексы для быстрого поиска
CREATE INDEX idx_memories_family_id ON memories(family_id);
CREATE INDEX idx_memories_created_by ON memories(created_by);
CREATE INDEX idx_memories_date ON memories(memory_date);
CREATE INDEX idx_memories_category ON memories(category);
CREATE INDEX idx_media_memory_id ON media(memory_id);
CREATE INDEX idx_comments_memory_id ON comments(memory_id);
CREATE INDEX idx_likes_memory_id ON likes(memory_id);

-- Полнотекстовый поиск
CREATE INDEX idx_memories_title_trgm ON memories USING gin (title gin_trgm_ops);
CREATE INDEX idx_memories_description_trgm ON memories USING gin (description gin_trgm_ops);
CREATE INDEX idx_tags_name_trgm ON tags USING gin (name gin_trgm_ops);

-- ==================== ФУНКЦИИ И ТРИГГЕРЫ ====================

-- Функция для обновления updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Триггеры для автоматического обновления updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_memories_updated_at BEFORE UPDATE ON memories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_comments_updated_at BEFORE UPDATE ON comments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Функция для записи истории изменений
CREATE OR REPLACE FUNCTION record_memory_change()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'UPDATE') THEN
        INSERT INTO memory_history (memory_id, changed_by, changes)
        VALUES (
            NEW.id,
            NEW.created_by,
            jsonb_build_object(
                'old', row_to_json(OLD),
                'new', row_to_json(NEW)
            )
        );
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Триггер для истории изменений
CREATE TRIGGER memory_change_history AFTER UPDATE ON memories
    FOR EACH ROW EXECUTE FUNCTION record_memory_change();

-- ==================== ПРЕДСТАВЛЕНИЯ (VIEWS) ====================

-- Представление для статистики пользователя
CREATE VIEW user_statistics AS
SELECT 
    u.id as user_id,
    u.name,
    COUNT(DISTINCT m.id) as total_memories,
    COUNT(DISTINCT med.id) as total_media,
    COUNT(DISTINCT l.id) as total_likes_received,
    COUNT(DISTINCT c.id) as total_comments
FROM users u
LEFT JOIN memories m ON u.id = m.created_by
LEFT JOIN media med ON m.id = med.memory_id
LEFT JOIN likes l ON m.id = l.memory_id
LEFT JOIN comments c ON m.id = c.memory_id
GROUP BY u.id, u.name;

-- Представление для популярных воспоминаний
CREATE VIEW popular_memories AS
SELECT 
    m.id,
    m.title,
    m.family_id,
    COUNT(DISTINCT l.id) as like_count,
    COUNT(DISTINCT c.id) as comment_count,
    COUNT(DISTINCT med.id) as media_count
FROM memories m
LEFT JOIN likes l ON m.id = l.memory_id
LEFT JOIN comments c ON m.id = c.memory_id
LEFT JOIN media med ON m.id = med.memory_id
GROUP BY m.id, m.title, m.family_id
ORDER BY like_count DESC, comment_count DESC;

-- ==================== ДАННЫЕ ДЛЯ ПРИМЕРА ====================

-- Категории по умолчанию (теги)
INSERT INTO tags (name) VALUES 
    ('семья'),
    ('путешествия'),
    ('праздники'),
    ('дети'),
    ('природа'),
    ('друзья'),
    ('работа'),
    ('хобби'),
    ('спорт'),
    ('музыка');

-- Шаблоны воспоминаний
INSERT INTO memory_templates (name, description, structure, category, is_public) VALUES
('Путешествие', 'Шаблон для воспоминаний о путешествиях', 
 '{"fields": [
    {"name": "destination", "type": "text", "label": "Место назначения"},
    {"name": "duration", "type": "text", "label": "Продолжительность"},
    {"name": "highlights", "type": "textarea", "label": "Основные моменты"}
  ]}', 
 'travel', true),

('День рождения', 'Шаблон для празднования дней рождения',
 '{"fields": [
    {"name": "person", "type": "text", "label": "Именинник"},
    {"name": "age", "type": "number", "label": "Возраст"},
    {"name": "location", "type": "text", "label": "Место празднования"},
    {"name": "guests", "type": "textarea", "label": "Гости"}
  ]}',
 'celebration', true),

('Достижение', 'Шаблон для важных достижений',
 '{"fields": [
    {"name": "achievement", "type": "text", "label": "Достижение"},
    {"name": "date", "type": "date", "label": "Дата"},
    {"name": "description", "type": "textarea", "label": "Описание"}
  ]}',
 'achievement', true);

-- ==================== ПРАВА ДОСТУПА ====================

-- Создание ролей (опционально)
-- CREATE ROLE family_memories_app WITH LOGIN PASSWORD 'your_password';
-- GRANT CONNECT ON DATABASE family_memories TO family_memories_app;
-- GRANT USAGE ON SCHEMA public TO family_memories_app;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO family_memories_app;
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO family_memories_app;