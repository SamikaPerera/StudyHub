const { pool } = require('../config/db');

const getAll = async (userId, { search, status, priority, category } = {}) => {
  let sql    = 'SELECT * FROM tasks WHERE user_id = ?';
  const args = [userId];
  if (search)   { sql += ' AND title LIKE ?'; args.push(`%${search}%`); }
  if (status)   { sql += ' AND status = ?'; args.push(status); }
  if (priority) { sql += ' AND priority = ?'; args.push(priority); }
  if (category) { sql += ' AND category = ?'; args.push(category); }
  sql += ' ORDER BY FIELD(priority,"urgent","high","medium","low"), due_date ASC, created_at DESC';
  const [rows] = await pool.query(sql, args);
  return rows;
};

const getById = async (id, userId) => {
  const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
  return rows[0] || null;
};

const create = async (userId, { title, description, status, priority, category, due_date, due_time }) => {
  const [result] = await pool.query(
    'INSERT INTO tasks (user_id, title, description, status, priority, category, due_date, due_time) VALUES (?,?,?,?,?,?,?,?)',
    [userId, title, description || '', status || 'todo', priority || 'medium', category || 'General', due_date || null, due_time || null]
  );
  return result.insertId;
};

const update = async (id, userId, fields) => {
  const allowed = ['title', 'description', 'status', 'priority', 'category', 'due_date', 'due_time'];
  const updates = [];
  const values  = [];
  for (const k of allowed) {
    if (fields[k] !== undefined) { updates.push(`${k} = ?`); values.push(fields[k]); }
  }
  if (!updates.length) return;
  values.push(id, userId);
  await pool.query(`UPDATE tasks SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`, values);
};

const remove = async (id, userId) => {
  await pool.query('DELETE FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
};

const getStats = async (userId) => {
  const [rows] = await pool.query(
    `SELECT
       COUNT(*) AS total,
       SUM(status = 'done') AS completed,
       SUM(status = 'in_progress') AS in_progress,
       SUM(status = 'todo') AS todo,
       SUM(due_date = CURDATE() AND status != 'done') AS due_today
     FROM tasks WHERE user_id = ?`,
    [userId]
  );
  return rows[0];
};

module.exports = { getAll, getById, create, update, remove, getStats };
