const { pool } = require('../config/database');
const bcrypt   = require('bcryptjs');

class User {
  /** Find user by username */
  static async findByUsername(username) {
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE username = ? LIMIT 1',
      [username]
    );
    return rows[0] || null;
  }

  /** Find user by id (safe — no password) */
  static async findById(id) {
    const [rows] = await pool.execute(
      'SELECT id, username, name, role, created_at FROM users WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0] || null;
  }

  /** Verify plain password against stored hash */
  static async verifyPassword(plain, hash) {
    return bcrypt.compare(plain, hash);
  }

  /** Strip password from user object */
  static sanitize(user) {
    const { password, ...safe } = user;
    return safe;
  }
}

module.exports = User;
