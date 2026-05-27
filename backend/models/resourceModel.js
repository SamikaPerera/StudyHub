const { pool } = require('../config/db');
const fs       = require('fs');
const path     = require('path');

const getAll = async (userId, { search, type, category } = {}) => {
  let sql    = 'SELECT * FROM resources WHERE user_id = ?';
  const args = [userId];
  if (search)   { sql += ' AND (title LIKE ? OR description LIKE ?)'; args.push(`%${search}%`, `%${search}%`); }
  if (type)     { sql += ' AND type = ?'; args.push(type); }
  if (category) { sql += ' AND category = ?'; args.push(category); }
  sql += ' ORDER BY created_at DESC';
  const [rows] = await pool.query(sql, args);
  return rows;
};

const getById = async (id, userId) => {
  const [rows] = await pool.query('SELECT * FROM resources WHERE id = ? AND user_id = ?', [id, userId]);
  return rows[0] || null;
};

const create = async (userId, { title, description, type, file_path, file_name, file_size, url, category, subject }) => {
  const [result] = await pool.query(
    'INSERT INTO resources (user_id, title, description, type, file_path, file_name, file_size, url, category, subject) VALUES (?,?,?,?,?,?,?,?,?,?)',
    [userId, title, description || '', type || 'other', file_path || null, file_name || null, file_size || null, url || null, category || 'General', subject || '']
  );
  return result.insertId;
};

const update = async (id, userId, fields) => {
  const allowed = ['title', 'description', 'type', 'url', 'category', 'subject'];
  const updates = [];
  const values  = [];
  for (const k of allowed) {
    if (fields[k] !== undefined) { updates.push(`${k} = ?`); values.push(fields[k]); }
  }
  if (!updates.length) return;
  values.push(id, userId);
  await pool.query(`UPDATE resources SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`, values);
};

const remove = async (id, userId) => {
  const [rows] = await pool.query('SELECT file_path FROM resources WHERE id = ? AND user_id = ?', [id, userId]);
  if (rows[0]?.file_path) {
    const abs = path.join(__dirname, '..', rows[0].file_path);
    if (fs.existsSync(abs)) fs.unlinkSync(abs);
  }
  await pool.query('DELETE FROM resources WHERE id = ? AND user_id = ?', [id, userId]);
};

const incrementDownloads = async (id) => {
  await pool.query('UPDATE resources SET downloads = downloads + 1 WHERE id = ?', [id]);
};

module.exports = { getAll, getById, create, update, remove, incrementDownloads };
