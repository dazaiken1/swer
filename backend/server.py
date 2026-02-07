# VULNERABLE WEB APPLICATION FOR EDUCATIONAL PURPOSES ONLY
# This application contains INTENTIONAL security vulnerabilities
# DO NOT use this code in production!

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import sqlite3
import hashlib
import jwt
import os
import time
from datetime import datetime, timedelta
from pathlib import Path
from werkzeug.utils import secure_filename

flask_app = Flask(__name__)
CORS(flask_app)  # Allow all origins for simplicity

# VULNERABILITY: Weak JWT secret
JWT_SECRET = "secret"  # Intentionally weak secret

UPLOAD_FOLDER = Path(__file__).parent / 'uploads'
UPLOAD_FOLDER.mkdir(exist_ok=True)
flask_app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# Database setup
DB_PATH = Path(__file__).parent / 'vulnerable.db'

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    cursor = conn.cursor()
    
    # Create users table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            avatar TEXT,
            bio TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Create comments table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS comments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            content TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    ''')
    
    # Create reset_tokens table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS reset_tokens (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            token TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    ''')
    
    conn.commit()
    conn.close()

# VULNERABILITY: MD5 password hashing without salt
def hash_password(password):
    """Intentionally using MD5 without salt - VULNERABLE!"""
    return hashlib.md5(password.encode()).hexdigest()

# VULNERABILITY: Predictable reset token based on timestamp
def generate_reset_token(user_id):
    """Token based on timestamp - easily predictable! VULNERABLE!"""
    timestamp = int(time.time())
    token = hashlib.md5(f"{user_id}{timestamp}".encode()).hexdigest()
    return token

@flask_app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    
    if not username or not email or not password:
        return jsonify({'error': 'All fields are required'}), 400
    
    # VULNERABILITY: MD5 hash without salt
    hashed_password = hash_password(password)
    
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute(
            'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
            (username, email, hashed_password)
        )
        conn.commit()
        user_id = cursor.lastrowid
        conn.close()
        
        return jsonify({
            'message': 'User registered successfully',
            'user_id': user_id
        }), 201
    except sqlite3.IntegrityError:
        return jsonify({'error': 'Username or email already exists'}), 400

@flask_app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    # VULNERABILITY: SQL Injection - string concatenation!
    conn = get_db()
    cursor = conn.cursor()
    
    # Intentionally vulnerable SQL query
    query = f"SELECT * FROM users WHERE username = '{username}' AND password = '{hash_password(password)}'"
    print(f"[VULNERABLE QUERY]: {query}")  # Log for educational purposes
    
    try:
        cursor.execute(query)
        user = cursor.fetchone()
        conn.close()
        
        if user:
            # VULNERABILITY: Weak JWT secret
            token = jwt.encode(
                {
                    'user_id': user['id'],
                    'username': user['username'],
                    'exp': datetime.utcnow() + timedelta(hours=24)
                },
                JWT_SECRET,
                algorithm='HS256'
            )
            
            return jsonify({
                'message': 'Login successful',
                'token': token,
                'user_id': user['id']
            })
        else:
            return jsonify({'error': 'Invalid credentials'}), 401
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@flask_app.route('/api/profile/<int:user_id>', methods=['GET'])
def get_profile(user_id):
    # VULNERABILITY: IDOR - No authorization check!
    # Anyone can access any user's profile by changing the ID
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT id, username, email, avatar, bio, created_at FROM users WHERE id = ?', (user_id,))
    user = cursor.fetchone()
    conn.close()
    
    if user:
        return jsonify(dict(user))
    else:
        return jsonify({'error': 'User not found'}), 404

@flask_app.route('/api/profile/<int:user_id>', methods=['PUT'])
def update_profile(user_id):
    # VULNERABILITY: IDOR - No authorization check!
    data = request.json
    bio = data.get('bio', '')
    
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('UPDATE users SET bio = ? WHERE id = ?', (bio, user_id))
    conn.commit()
    conn.close()
    
    return jsonify({'message': 'Profile updated'})

@flask_app.route('/api/comments', methods=['GET'])
def get_comments():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('''
        SELECT c.id, c.content, c.created_at, u.username, u.id as user_id
        FROM comments c
        JOIN users u ON c.user_id = u.id
        ORDER BY c.created_at DESC
    ''')
    comments = [dict(row) for row in cursor.fetchall()]
    conn.close()
    
    return jsonify(comments)

@flask_app.route('/api/comments', methods=['POST'])
def add_comment():
    data = request.json
    user_id = data.get('user_id')
    content = data.get('content')
    
    if not user_id or not content:
        return jsonify({'error': 'User ID and content required'}), 400
    
    # VULNERABILITY: XSS - No sanitization of content!
    # JavaScript in comments will be executed
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        'INSERT INTO comments (user_id, content) VALUES (?, ?)',
        (user_id, content)
    )
    conn.commit()
    comment_id = cursor.lastrowid
    conn.close()
    
    return jsonify({
        'message': 'Comment added',
        'comment_id': comment_id
    }), 201

@flask_app.route('/api/search', methods=['GET'])
def search_users():
    query = request.args.get('q', '')
    
    # VULNERABILITY: SQL Injection in search!
    conn = get_db()
    cursor = conn.cursor()
    
    sql = f"SELECT id, username, email FROM users WHERE username LIKE '%{query}%'"
    print(f"[VULNERABLE SEARCH QUERY]: {sql}")  # Log for educational purposes
    
    try:
        cursor.execute(sql)
        users = [dict(row) for row in cursor.fetchall()]
        conn.close()
        return jsonify(users)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@flask_app.route('/api/upload', methods=['POST'])
def upload_file():
    # VULNERABILITY: No file type validation!
    # Can upload any file type including executable scripts
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    user_id = request.form.get('user_id')
    
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    # Intentionally NOT validating file type or extension
    filename = file.filename  # Not even using secure_filename!
    filepath = os.path.join(flask_app.config['UPLOAD_FOLDER'], filename)
    file.save(filepath)
    
    # Update user avatar
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('UPDATE users SET avatar = ? WHERE id = ?', (filename, user_id))
    conn.commit()
    conn.close()
    
    return jsonify({
        'message': 'File uploaded',
        'filename': filename
    })

@flask_app.route('/api/uploads/<filename>', methods=['GET'])
def get_upload(filename):
    # VULNERABILITY: Path traversal possible!
    return send_from_directory(flask_app.config['UPLOAD_FOLDER'], filename)

@flask_app.route('/api/reset-password', methods=['POST'])
def request_reset():
    data = request.json
    email = data.get('email')
    
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT id FROM users WHERE email = ?', (email,))
    user = cursor.fetchone()
    
    if user:
        user_id = user['id']
        # VULNERABILITY: Predictable token
        token = generate_reset_token(user_id)
        
        cursor.execute(
            'INSERT INTO reset_tokens (user_id, token) VALUES (?, ?)',
            (user_id, token)
        )
        conn.commit()
        conn.close()
        
        return jsonify({
            'message': 'Reset token generated',
            'token': token  # In real app, this would be sent via email
        })
    else:
        conn.close()
        return jsonify({'error': 'User not found'}), 404

@flask_app.route('/api/verify-token', methods=['POST'])
def verify_token():
    # VULNERABILITY: JWT verification can be bypassed
    data = request.json
    token = data.get('token')
    
    try:
        # Intentionally allowing 'none' algorithm
        decoded = jwt.decode(token, JWT_SECRET, algorithms=['HS256', 'none'])
        return jsonify({
            'valid': True,
            'data': decoded
        })
    except:
        return jsonify({'valid': False}), 401

# Initialize database on startup
init_db()
print("\n" + "="*60)
print("VULNERABLE WEB APPLICATION - EDUCATIONAL PURPOSES ONLY")
print("="*60)
print("\nThis application contains intentional vulnerabilities:")
print("  ⚠️  SQL Injection in login and search")
print("  ⚠️  XSS in comments (no sanitization)")
print("  ⚠️  IDOR in profile access")
print("  ⚠️  MD5 passwords without salt")
print("  ⚠️  Predictable reset tokens")
print("  ⚠️  Weak JWT secret ('secret')")
print("  ⚠️  No file upload validation")
print("\n" + "="*60 + "\n")

# Create ASGI compatible app for uvicorn
from asgiref.wsgi import WsgiToAsgi
app = WsgiToAsgi(flask_app)

if __name__ == '__main__':
    flask_app.run(host='0.0.0.0', port=8001, debug=True)
