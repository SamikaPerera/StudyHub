const { pool } = require('../config/db');

const findByEmail = async (email) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0] || null;
};

const findById = async (id) => {
  const [rows] = await pool.query(
    'SELECT id, name, email, avatar, role, streak, last_study, last_login, is_active, created_at FROM users WHERE id = ?',
    [id]
  );
  return rows[0] || null;
};

const create = async ({ name, email, password }) => {
  const [result] = await pool.query(
    'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
    [name, email, password]
  );
  return result.insertId;
};

const updateLastLogin = async (id) => {
  await pool.query('UPDATE users SET last_login = NOW() WHERE id = ?', [id]);
};

const updateProfile = async (id, fields) => {
  const allowed = ['name', 'avatar'];
  const updates = [];
  const values  = [];
  for (const key of allowed) {
    if (fields[key] !== undefined) {
      updates.push(`${key} = ?`);
      values.push(fields[key]);
    }
  }
  if (!updates.length) return;
  values.push(id);
  await pool.query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, values);
};

const updatePassword = async (id, hashedPassword) => {
  await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, id]);
};

const updateStreak = async (id) => {
  const today = new Date().toISOString().slice(0, 10);
  const [rows] = await pool.query('SELECT last_study, streak FROM users WHERE id = ?', [id]);
  if (!rows.length) return;
  const { last_study, streak } = rows[0];

  let newStreak = streak;
  if (!last_study) {
    newStreak = 1;
  } else {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yStr = yesterday.toISOString().slice(0, 10);
    if (last_study === yStr)      newStreak = streak + 1;
    else if (last_study !== today) newStreak = 1;
  }

  await pool.query(
    'UPDATE users SET streak = ?, last_study = ? WHERE id = ?',
    [newStreak, today, id]
  );
  return newStreak;
};

const getAll = async () => {
  const [rows] = await pool.query(
    'SELECT id, name, email, avatar, role, streak, last_login, is_active, created_at FROM users ORDER BY created_at DESC'
  );
  return rows;
};

const toggleActive = async (id) => {
  await pool.query('UPDATE users SET is_active = NOT is_active WHERE id = ?', [id]);
};

const remove = async (id) => {
  await pool.query('DELETE FROM users WHERE id = ?', [id]);
};

module.exports = { findByEmail, findById, create, updateLastLogin, updateProfile, updatePassword, updateStreak, getAll, toggleActive, remove };
