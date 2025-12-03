# Базовый образ Node.js
FROM node:18-alpine

# Установка системных зависимостей
RUN apk add --no-cache \
    ffmpeg \
    tesseract-ocr \
    tesseract-ocr-data-rus \
    python3 \
    make \
    g++ \
    cairo-dev \
    jpeg-dev \
    pango-dev \
    giflib-dev

# Создание рабочей директории
WORKDIR /app

# Копирование package.json и package-lock.json
COPY package*.json ./

# Установка зависимостей
RUN npm ci --only=production && npm cache clean --force

# Копирование исходного кода
COPY . .

# Создание необходимых директорий
RUN mkdir -p uploads logs

# Установка прав доступа
RUN chown -R node:node /app

# Переключение на непривилегированного пользователя
USER node

# Открытие порта
EXPOSE 3000

# Healthcheck
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD node healthcheck.js

# Запуск приложения
CMD ["node", "server.js"]