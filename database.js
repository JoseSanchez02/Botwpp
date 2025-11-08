import Database from 'better-sqlite3';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRATION = '24h';

const db = new Database('bot.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT UNIQUE NOT NULL,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    token TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
  )
`);

export function registerUser(phone, username, password) {
  try {
    const hashedPassword = bcrypt.hashSync(password, 10);
    const stmt = db.prepare('INSERT INTO users (phone, username, password) VALUES (?, ?, ?)');
    const result = stmt.run(phone, username, hashedPassword);
    return { success: true, userId: result.lastInsertRowid };
  } catch (error) {
    if (error.message.includes('UNIQUE constraint')) {
      return { success: false, error: 'Usuario o teléfono ya existe' };
    }
    return { success: false, error: error.message };
  }
}

export function loginUser(phone, password) {
  try {
    const stmt = db.prepare('SELECT * FROM users WHERE phone = ?');
    const user = stmt.get(phone);

    if (!user) {
      return { success: false, error: 'Usuario no encontrado' };
    }

    const isValidPassword = bcrypt.compareSync(password, user.password);

    if (!isValidPassword) {
      return { success: false, error: 'Contraseña incorrecta' };
    }

    const token = jwt.sign(
      { userId: user.id, phone: user.phone, username: user.username },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRATION }
    );

    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const sessionStmt = db.prepare('INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, ?)');
    sessionStmt.run(user.id, token, expiresAt);

    return {
      success: true,
      token,
      user: {
        id: user.id,
        phone: user.phone,
        username: user.username
      }
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export function verifyToken(token) {
  try {
    const stmt = db.prepare(`
      SELECT s.*, u.phone, u.username 
      FROM sessions s 
      JOIN users u ON s.user_id = u.id 
      WHERE s.token = ? AND datetime(s.expires_at) > datetime('now')
    `);
    const session = stmt.get(token);

    if (!session) {
      return { success: false, error: 'Token inválido o expirado' };
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    return {
      success: true,
      user: {
        id: decoded.userId,
        phone: decoded.phone,
        username: decoded.username
      }
    };
  } catch (error) {
    return { success: false, error: 'Token inválido' };
  }
}

export function logoutUser(token) {
  try {
    const stmt = db.prepare('DELETE FROM sessions WHERE token = ?');
    stmt.run(token);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export function getActiveToken(phone) {
  try {
    const stmt = db.prepare(`
      SELECT s.token 
      FROM sessions s 
      JOIN users u ON s.user_id = u.id 
      WHERE u.phone = ? AND datetime(s.expires_at) > datetime('now')
      ORDER BY s.created_at DESC 
      LIMIT 1
    `);
    const session = stmt.get(phone);
    return session ? session.token : null;
  } catch (error) {
    return null;
  }
}

export default db;

