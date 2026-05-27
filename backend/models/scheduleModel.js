const { pool } = require('../config/db');

const getAll = async (userId, day) => {
  let sql    = 'SELECT * FROM schedules WHERE user_id = ?';
  const args = [userId];
  if (day) { sql += ' AND day_of_week = ?'; args.push(day); }
  sql += ' ORDER BY FIELD(day_of_week,"Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"), start_time ASC';
  const [rows] = await pool.query(sql, args);
  return rows;
};

const getById = async (id, userId) => {
  const [rows] = await pool.query('SELECT * FROM schedules WHERE id = ? AND user_id = ?', [id, userId]);
  return rows[0] || null;
};

const create = async (userId, { title, subject, day_of_week, start_time, end_time, location, color, recurring }) => {
  const [result] = await pool.query(
    'INSERT INTO schedules (user_id, title, subject, day_of_week, start_time, end_time, location, color, recurring) VALUES (?,?,?,?,?,?,?,?,?)',
    [userId, title, subject || '', day_of_week, start_time, end_time, location || '', color || '#6366f1', recurring !== false ? 1 : 0]
  );
  return result.insertId;
};

const update = async (id, userId, fields) => {
  const allowed = ['title', 'subject', 'day_of_week', 'start_time', 'end_time', 'location', 'color', 'recurring'];
  const updates = [];
  const values  = [];
  for (const k of allowed) {
    if (fields[k] !== undefined) { updates.push(`${k} = ?`); values.push(fields[k]); }
  }
  if (!updates.length) return;
  values.push(id, userId);
  await pool.query(`UPDATE schedules SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`, values);
};

const remove = async (id, userId) => {
  await pool.query('DELETE FROM schedules WHERE id = ? AND user_id = ?', [id, userId]);
};

module.exports = { getAll, getById, create, update, remove };
