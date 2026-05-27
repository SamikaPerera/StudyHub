const { pool } = require('../config/db');

const getAll = async (userId, { search, category } = {}) => {
  let sql    = 'SELECT * FROM notes WHERE user_id = ?';
  const args = [userId];
  if (search) { sql += ' AND (title LIKE ? OR content LIKE ?)'; args.push(`%${search}%`, `%${search}%`); }
  if (category) { sql += ' AND category = ?'; args.push(category); }
  sql += ' ORDER BY pinned DESC, updated_at DESC';
  const [rows] = await pool.query(sql, args);
  return rows;
};

const getById = async (id, userId) => {
  const [rows] = await pool.query('SELECT * FROM notes WHERE id = ? AND user_id = ?', [id, userId]);
  return rows[0] || null;
};

const create = async (userId, { title, content, category, tags, color, pinned }) => {
  const [result] = await pool.query(
    'INSERT INTO notes (user_id, title, content, category, tags, color, pinned) VALUES (?,?,?,?,?,?,?)',
    [userId, title, content || '', category || 'General', tags || '', color || '#6366f1', pinned ? 1 : 0]
  );
  return result.insertId;
};

const update = async (id, userId, fields) => {
  const allowed = ['title', 'content', 'category', 'tags', 'color', 'pinned'];
  const updates = [];
  const values  = [];
  for (const k of allowed) {
    if (fields[k] !== undefined) { updates.push(`${k} = ?`); values.push(fields[k]); }
  }
  if (!updates.length) return;
  values.push(id, userId);
  await pool.query(`UPDATE notes SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`, values);
};

const remove = async (id, userId) => {
  await pool.query('DELETE FROM notes WHERE id = ? AND user_id = ?', [id, userId]);
};

const getCategories = async (userId) => {
  const [rows] = await pool.query(
    'SELECT DISTINCT category FROM notes WHERE user_id = ? ORDER BY category',
    [userId]
  );
  return rows.map((r) => r.category);
};

module.exports = { getAll, getById, create, update, remove, getCategories };
