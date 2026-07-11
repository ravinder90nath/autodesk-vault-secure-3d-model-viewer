const { pool } = require('../config/database');

class Model {

  /** Get all models with author join, optional category filter */
  static async findAll(filters = {}) {
    let sql = `
      SELECT m.id, m.name, m.description, m.category,
             m.file_name, m.file_path, m.file_format,
             m.file_size, m.urn, m.author_id,
             m.created_at, m.updated_at,
             u.name AS author_name
      FROM models m
      JOIN users u ON u.id = m.author_id
    `;
    const params = [];
    if (filters.category) {
      sql += ' WHERE m.category = ?';
      params.push(filters.category);
    }
    sql += ' ORDER BY m.created_at DESC';
    const [rows] = await pool.execute(sql, params);
    return rows;
  }

  /** Get single model by id */
  static async findById(id) {
    const [rows] = await pool.execute(
      `SELECT m.id, m.name, m.description, m.category,
              m.file_name, m.file_path, m.file_format,
              m.file_size, m.urn, m.author_id,
              m.created_at, m.updated_at,
              u.name AS author_name
       FROM models m
       JOIN users u ON u.id = m.author_id
       WHERE m.id = ? LIMIT 1`,
      [id]
    );
    return rows[0] || null;
  }

  /** Create a model record */
  static async create({ name, description, category, file_name, file_path, file_format, file_size, urn, author_id }) {
    const [result] = await pool.execute(
      `INSERT INTO models
         (name, description, category, file_name, file_path, file_format, file_size, urn, author_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        description || '',
        category,
        file_name,
        file_path,
        file_format,
        file_size || '0 KB',
        urn || null,
        author_id,
      ]
    );
    return this.findById(result.insertId);
  }

  /** Update metadata (name / description / category) */
  static async update(id, { name, description, category }) {
    await pool.execute(
      `UPDATE models
         SET name = ?, description = ?, category = ?, updated_at = NOW()
       WHERE id = ?`,
      [name, description || '', category, id]
    );
    return this.findById(id);
  }

  /** Update URN after APS translation */
  static async setUrn(id, urn) {
    await pool.execute(
      'UPDATE models SET urn = ?, updated_at = NOW() WHERE id = ?',
      [urn, id]
    );
  }

  /** Delete model and return deleted record */
  static async delete(id) {
    const model = await this.findById(id);
    if (!model) return null;
    await pool.execute('DELETE FROM models WHERE id = ?', [id]);
    return model;
  }

  /** Distinct categories that have at least one model */
  static async getCategories() {
    const [rows] = await pool.execute(
      'SELECT DISTINCT category FROM models ORDER BY category ASC'
    );
    return rows.map(r => r.category);
  }
}

module.exports = Model;
