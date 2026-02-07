# 🚨 УЯЗВИМОЕ ВЕБ-ПРИЛОЖЕНИЕ (УЧЕБНЫЙ ПРОЕКТ)

## ⚠️ ВНИМАНИЕ!
Это учебное приложение создано **ИСКЛЮЧИТЕЛЬНО** в образовательных целях для изучения уязвимостей веб-безопасности.

**НЕ ИСПОЛЬЗУЙТЕ** этот код в реальных проектах!

Все уязвимости реализованы намеренно и очевидно помечены в коде.

---

## 📋 Описание проекта

Веб-приложение с функционалом:
- ✅ Регистрация и вход пользователей
- ✅ Профиль пользователя с биографией
- ✅ Комментарии/посты
- ✅ Загрузка файлов (аватар)
- ✅ Поиск пользователей

---

## 🐛 Реализованные уязвимости

### 1. **SQL Injection**
- **Где:** `/api/login`, `/api/search`
- **Описание:** Использование конкатенации строк в SQL запросах
- **Эксплуатация:** `username: admin' OR '1'='1' --`

### 2. **XSS (Cross-Site Scripting)**
- **Где:** `/api/comments` (комментарии)
- **Описание:** Отсутствие санитизации HTML
- **Эксплуатация:** `<script>alert('XSS')</script>`

### 3. **IDOR (Insecure Direct Object Reference)**
- **Где:** `/api/profile/<user_id>`
- **Описание:** Нет проверки авторизации
- **Эксплуатация:** Перебор ID: `/api/profile/1`, `/api/profile/2`...

### 4. **Слабое хеширование паролей**
- **Где:** Функция `hash_password()`
- **Описание:** MD5 без соли
- **Эксплуатация:** Взлом через rainbow tables

### 5. **Предсказуемые токены**
- **Где:** Функция `generate_reset_token()`
- **Описание:** Генерация на основе времени
- **Эксплуатация:** Предсказание токена по timestamp

### 6. **Слабый JWT секрет**
- **Где:** `JWT_SECRET = "secret"`
- **Описание:** Простой секрет для подписи
- **Эксплуатация:** Подделка токенов

### 7. **Отсутствие валидации файлов**
- **Где:** `/api/upload`
- **Описание:** Нет проверки типа/размера файлов
- **Эксплуатация:** Загрузка любых файлов (включая скрипты)

---

## 📁 Структура проекта

```
/app/
├── backend/
│   ├── server.py              # Flask сервер с уязвимостями
│   ├── requirements.txt       # Python зависимости
│   ├── .env                   # Переменные окружения
│   ├── vulnerable.db          # SQLite база данных (создаётся автоматически)
│   └── uploads/               # Загруженные файлы (создаётся автоматически)
│
├── frontend/
│   ├── src/
│   │   ├── App.js            # React приложение
│   │   └── App.css           # Стили
│   ├── package.json          # Node зависимости
│   └── .env                  # Frontend переменные окружения
│
├── VULNERABILITIES.md        # Подробная документация уязвимостей
└── README.md                 # Этот файл
```

---

## 🚀 Инструкции по запуску

### Требования
- Python 3.8+
- Node.js 16+
- Yarn package manager

### Вариант 1: Автоматический запуск (если используется Emergent)

Проект уже настроен и запущен! Откройте браузер и перейдите на frontend URL.

### Вариант 2: Ручной запуск

#### Backend (Flask)

```bash
# Перейти в директорию backend
cd /app/backend

# Установить зависимости
pip install -r requirements.txt

# Запустить сервер (база данных создастся автоматически)
python server.py
```

Backend будет доступен на `http://0.0.0.0:8001`

#### Frontend (React)

```bash
# Перейти в директорию frontend
cd /app/frontend

# Установить зависимости
yarn install

# Запустить dev сервер
yarn start
```

Frontend будет доступен на `http://localhost:3000`

---

## 🧪 Как тестировать уязвимости

### SQL Injection в логине:
```bash
# Войти без пароля
POST /api/login
{
  "username": "admin' OR '1'='1' --",
  "password": "anything"
}
```

### XSS в комментариях:
```bash
# Создать вредоносный комментарий
POST /api/comments
{
  "user_id": 1,
  "content": "<img src=x onerror='alert(document.cookie)'>"
}
```

### IDOR для доступа к чужим профилям:
```bash
# Перебрать профили
GET /api/profile/1
GET /api/profile/2
GET /api/profile/3
```

### SQL Injection в поиске:
```bash
# Извлечь все данные
GET /api/search?q=' UNION SELECT id, username, password FROM users --
```

### Загрузка вредоносных файлов:
```bash
# Загрузить shell-скрипт
POST /api/upload
Form data:
  - file: shell.php
  - user_id: 1
```

Подробные сценарии тестирования смотрите в `VULNERABILITIES.md`

---

## 📚 Файлы для изучения

1. **`/app/backend/server.py`** - Основной код с уязвимостями (с комментариями)
2. **`/app/VULNERABILITIES.md`** - Подробное описание каждой уязвимости + способы эксплуатации
3. **`/app/frontend/src/App.js`** - Frontend с формами для тестирования

---

## 🎓 Образовательные ресурсы

- **OWASP Top 10:** https://owasp.org/www-project-top-ten/
- **SQL Injection:** https://portswigger.net/web-security/sql-injection
- **XSS:** https://owasp.org/www-community/attacks/xss/
- **IDOR:** https://portswigger.net/web-security/access-control/idor

---

## 🔒 Как исправить уязвимости

### SQL Injection → Используйте параметризованные запросы:
```python
cursor.execute("SELECT * FROM users WHERE username = ?", (username,))
```

### XSS → Санитизируйте ввод:
```python
import bleach
cleaned = bleach.clean(content)
```

### IDOR → Проверяйте авторизацию:
```python
if current_user_id != requested_user_id:
    return jsonify({'error': 'Forbidden'}), 403
```

### MD5 → Используйте bcrypt/argon2:
```python
import bcrypt
hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt())
```

### Слабые токены → Используйте cryptographically secure random:
```python
import secrets
token = secrets.token_urlsafe(32)
```

### JWT → Сильный секрет + проверка алгоритма:
```python
JWT_SECRET = secrets.token_hex(32)
jwt.decode(token, JWT_SECRET, algorithms=['HS256'])  # Только один алгоритм!
```

### File Upload → Валидируйте тип и размер:
```python
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS
```

---

## ⚖️ Правовая оговорка

Это приложение создано **ИСКЛЮЧИТЕЛЬНО** в образовательных целях.

Использование техник из этого проекта против реальных систем без разрешения **НЕЗАКОННО** и может привести к уголовному преследованию.

Автор не несет ответственности за неправомерное использование этой информации.

**Изучайте безопасность этично и ответственно!**

---

## 📧 Для преподавателей

Этот проект может быть использован для:
- Демонстрации распространённых веб-уязвимостей
- Практических занятий по безопасности
- CTF соревнований
- Курсов по этичному хакингу

Каждая уязвимость задокументирована с примерами эксплуатации и методами защиты.

---

**Создано для обучения веб-безопасности 🛡️**
