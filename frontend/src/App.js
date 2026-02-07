import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import '@/App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Login Component
function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API}/login`, { username, password });
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('userId', response.data.user_id);
      setMessage('Успешный вход!');
      setTimeout(() => navigate('/profile/' + response.data.user_id), 1000);
    } catch (error) {
      setMessage('Ошибка: ' + (error.response?.data?.error || 'Неверные данные'));
    }
  };

  return (
    <div className="auth-container" data-testid="login-page">
      <div className="auth-card">
        <h1 data-testid="login-title">ВХОД</h1>
        <form onSubmit={handleLogin} data-testid="login-form">
          <div className="form-group">
            <label>Имя пользователя:</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Введите username"
              required
              data-testid="login-username-input"
            />
          </div>
          <div className="form-group">
            <label>Пароль:</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Введите пароль"
              required
              data-testid="login-password-input"
            />
          </div>
          <button type="submit" className="btn-primary" data-testid="login-submit-btn">
            Войти
          </button>
        </form>
        {message && <div className="message" data-testid="login-message">{message}</div>}
        <div className="auth-link">
          Нет аккаунта? <Link to="/register" data-testid="goto-register-link">Зарегистрироваться</Link>
        </div>
        <div className="vulnerability-note">
          ⚠️ Уязвимость: SQL Injection
        </div>
      </div>
    </div>
  );
}

// Register Component
function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API}/register`, { username, email, password });
      setMessage('Регистрация успешна!');
      setTimeout(() => navigate('/login'), 1500);
    } catch (error) {
      setMessage('Ошибка: ' + (error.response?.data?.error || 'Попробуйте снова'));
    }
  };

  return (
    <div className="auth-container" data-testid="register-page">
      <div className="auth-card">
        <h1 data-testid="register-title">РЕГИСТРАЦИЯ</h1>
        <form onSubmit={handleRegister} data-testid="register-form">
          <div className="form-group">
            <label>Имя пользователя:</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Выберите username"
              required
              data-testid="register-username-input"
            />
          </div>
          <div className="form-group">
            <label>Email:</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Введите email"
              required
              data-testid="register-email-input"
            />
          </div>
          <div className="form-group">
            <label>Пароль:</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Создайте пароль"
              required
              data-testid="register-password-input"
            />
          </div>
          <button type="submit" className="btn-primary" data-testid="register-submit-btn">
            Зарегистрироваться
          </button>
        </form>
        {message && <div className="message" data-testid="register-message">{message}</div>}
        <div className="auth-link">
          Уже есть аккаунт? <Link to="/login" data-testid="goto-login-link">Войти</Link>
        </div>
        <div className="vulnerability-note">
          ⚠️ Уязвимость: Пароли хранятся в MD5 без соли
        </div>
      </div>
    </div>
  );
}

// Profile Component
function Profile() {
  const { userId } = useParams();
  const [profile, setProfile] = useState(null);
  const [bio, setBio] = useState('');
  const [message, setMessage] = useState('');
  const [file, setFile] = useState(null);

  useEffect(() => {
    loadProfile();
  }, [userId]);

  const loadProfile = async () => {
    try {
      const response = await axios.get(`${API}/profile/${userId}`);
      setProfile(response.data);
      setBio(response.data.bio || '');
    } catch (error) {
      setMessage('Ошибка загрузки профиля');
    }
  };

  const updateBio = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API}/profile/${userId}`, { bio });
      setMessage('Профиль обновлён!');
      loadProfile();
    } catch (error) {
      setMessage('Ошибка обновления');
    }
  };

  const uploadAvatar = async (e) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('user_id', userId);

    try {
      await axios.post(`${API}/upload`, formData);
      setMessage('Аватар загружен!');
      loadProfile();
    } catch (error) {
      setMessage('Ошибка загрузки');
    }
  };

  if (!profile) return <div className="loading" data-testid="profile-loading">Загрузка...</div>;

  return (
    <div className="profile-container" data-testid="profile-page">
      <div className="profile-card">
        <h1 data-testid="profile-title">ПРОФИЛЬ ПОЛЬЗОВАТЕЛЯ</h1>
        
        {profile.avatar && (
          <div className="avatar" data-testid="profile-avatar">
            <img src={`${API}/uploads/${profile.avatar}`} alt="Avatar" />
          </div>
        )}

        <div className="profile-info">
          <p data-testid="profile-id"><strong>ID:</strong> {profile.id}</p>
          <p data-testid="profile-username"><strong>Имя:</strong> {profile.username}</p>
          <p data-testid="profile-email"><strong>Email:</strong> {profile.email}</p>
          <p data-testid="profile-bio"><strong>О себе:</strong> {profile.bio || 'Не указано'}</p>
        </div>

        <form onSubmit={updateBio} className="profile-form" data-testid="update-bio-form">
          <div className="form-group">
            <label>Обновить биографию:</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Расскажите о себе"
              rows="3"
              data-testid="bio-textarea"
            />
          </div>
          <button type="submit" className="btn-secondary" data-testid="update-bio-btn">
            Сохранить
          </button>
        </form>

        <form onSubmit={uploadAvatar} className="profile-form" data-testid="upload-avatar-form">
          <div className="form-group">
            <label>Загрузить аватар:</label>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files[0])}
              data-testid="avatar-file-input"
            />
          </div>
          <button type="submit" className="btn-secondary" data-testid="upload-avatar-btn">
            Загрузить
          </button>
        </form>

        {message && <div className="message" data-testid="profile-message">{message}</div>}

        <div className="vulnerability-note">
          ⚠️ Уязвимости: IDOR + небезопасная загрузка файлов
        </div>

        <div className="nav-links">
          <Link to="/comments" data-testid="goto-comments-link">Комментарии</Link>
          <Link to="/search" data-testid="goto-search-link">Поиск</Link>
        </div>
      </div>
    </div>
  );
}

// Comments Component
function Comments() {
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState('');
  const [message, setMessage] = useState('');
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    loadComments();
  }, []);

  const loadComments = async () => {
    try {
      const response = await axios.get(`${API}/comments`);
      setComments(response.data);
    } catch (error) {
      setMessage('Ошибка загрузки комментариев');
    }
  };

  const addComment = async (e) => {
    e.preventDefault();
    if (!userId) {
      setMessage('Войдите, чтобы оставить комментарий');
      return;
    }

    try {
      await axios.post(`${API}/comments`, { user_id: userId, content });
      setContent('');
      setMessage('Комментарий добавлен!');
      loadComments();
    } catch (error) {
      setMessage('Ошибка добавления комментария');
    }
  };

  return (
    <div className="comments-container" data-testid="comments-page">
      <div className="comments-card">
        <h1 data-testid="comments-title">КОММЕНТАРИИ</h1>

        <form onSubmit={addComment} className="comment-form" data-testid="add-comment-form">
          <div className="form-group">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Напишите комментарий..."
              rows="3"
              required
              data-testid="comment-content-textarea"
            />
          </div>
          <button type="submit" className="btn-primary" data-testid="add-comment-btn">
            Добавить комментарий
          </button>
        </form>

        {message && <div className="message" data-testid="comments-message">{message}</div>}

        <div className="vulnerability-note">
          ⚠️ Уязвимость: XSS (попробуйте &lt;script&gt;alert('XSS')&lt;/script&gt;)
        </div>

        <div className="comments-list">
          {comments.map((comment, index) => (
            <div key={comment.id} className="comment-item" data-testid={`comment-${index}`}>
              <div className="comment-header">
                <span className="comment-author" data-testid={`comment-author-${index}`}>
                  {comment.username}
                </span>
                <span className="comment-date" data-testid={`comment-date-${index}`}>
                  {new Date(comment.created_at).toLocaleString('ru-RU')}
                </span>
              </div>
              {/* VULNERABILITY: XSS - rendering HTML directly! */}
              <div 
                className="comment-content" 
                dangerouslySetInnerHTML={{ __html: comment.content }}
                data-testid={`comment-content-${index}`}
              />
            </div>
          ))}
        </div>

        <div className="nav-links">
          <Link to="/" data-testid="goto-home-link">На главную</Link>
        </div>
      </div>
    </div>
  );
}

// Search Component
function Search() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.get(`${API}/search?q=${query}`);
      setResults(response.data);
      setMessage('');
    } catch (error) {
      setMessage('Ошибка поиска: ' + (error.response?.data?.error || 'Попробуйте снова'));
      setResults([]);
    }
  };

  return (
    <div className="search-container" data-testid="search-page">
      <div className="search-card">
        <h1 data-testid="search-title">ПОИСК ПОЛЬЗОВАТЕЛЕЙ</h1>

        <form onSubmit={handleSearch} className="search-form" data-testid="search-form">
          <div className="form-group">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Введите имя пользователя"
              required
              data-testid="search-input"
            />
          </div>
          <button type="submit" className="btn-primary" data-testid="search-submit-btn">
            Найти
          </button>
        </form>

        {message && <div className="message error" data-testid="search-message">{message}</div>}

        <div className="vulnerability-note">
          ⚠️ Уязвимость: SQL Injection в поиске
        </div>

        {results.length > 0 && (
          <div className="search-results" data-testid="search-results">
            <h3>Результаты:</h3>
            {results.map((user, index) => (
              <div key={user.id} className="result-item" data-testid={`result-${index}`}>
                <Link to={`/profile/${user.id}`} data-testid={`result-link-${index}`}>
                  <strong>{user.username}</strong> ({user.email})
                </Link>
              </div>
            ))}
          </div>
        )}

        <div className="nav-links">
          <Link to="/" data-testid="goto-home-from-search-link">На главную</Link>
        </div>
      </div>
    </div>
  );
}

// Home Component
function Home() {
  return (
    <div className="home-container" data-testid="home-page">
      <div className="home-card">
        <h1 className="home-title" data-testid="home-title">
          🚨 УЧЕБНЫЙ ПРОЕКТ ПО БЕЗОПАСНОСТИ
        </h1>
        <div className="home-warning" data-testid="home-warning">
          <p>⚠️ Это приложение содержит <strong>НАМЕРЕННЫЕ</strong> уязвимости!</p>
          <p>НЕ используйте этот код в реальных проектах.</p>
        </div>

        <div className="vulnerabilities-list" data-testid="vulnerabilities-list">
          <h2>Реализованные уязвимости:</h2>
          <ul>
            <li>✅ SQL Injection в логине и поиске</li>
            <li>✅ XSS в комментариях</li>
            <li>✅ IDOR доступ к профилям</li>
            <li>✅ Пароли в MD5 без соли</li>
            <li>✅ Предсказуемые reset-токены</li>
            <li>✅ Слабый JWT секрет ("secret")</li>
            <li>✅ Загрузка файлов без валидации</li>
          </ul>
        </div>

        <div className="home-nav" data-testid="home-nav">
          <Link to="/register" className="nav-button" data-testid="home-register-btn">
            👤 Регистрация
          </Link>
          <Link to="/login" className="nav-button" data-testid="home-login-btn">
            🔑 Вход
          </Link>
          <Link to="/comments" className="nav-button" data-testid="home-comments-btn">
            💬 Комментарии
          </Link>
          <Link to="/search" className="nav-button" data-testid="home-search-btn">
            🔍 Поиск
          </Link>
        </div>

        <div className="home-docs" data-testid="home-docs">
          <p>📚 Документация уязвимостей в файле <code>VULNERABILITIES.md</code></p>
        </div>
      </div>
    </div>
  );
}

// Main App
function App() {
  return (
    <div className="App" data-testid="app">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/profile/:userId" element={<Profile />} />
          <Route path="/comments" element={<Comments />} />
          <Route path="/search" element={<Search />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
