const bcrypt    = require('bcryptjs');
const userModel = require('../models/userModel');
const { pool }  = require('../config/db');
const path      = require('path');
const fs        = require('fs');

const getProfile = async (req, res) => {
  try {
    const user = await userModel.findById(req.user.id);
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name } = req.body;
    await userModel.updateProfile(req.user.id, { name });
    const user = await userModel.findById(req.user.id);
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

    const existing = await userModel.findById(req.user.id);
    if (existing.avatar) {
      const old = path.join(__dirname, '..', existing.avatar);
      if (fs.existsSync(old)) fs.unlinkSync(old);
    }

    const avatarPath = req.file.path.replace(/\\/g, '/');
    await userModel.updateProfile(req.user.id, { avatar: avatarPath });
    const user = await userModel.findById(req.user.id);
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Both passwords required' });
    }
    const user  = await userModel.findByEmail(req.user.email);
    const match = await bcrypt.compare(currentPassword, user.password);
    if (!match) return res.status(401).json({ success: false, message: 'Current password incorrect' });

    const hashed = await bcrypt.hash(newPassword, 10);
    await userModel.updatePassword(req.user.id, hashed);
    res.json({ success: true, message: 'Password updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const logSession = async (req, res) => {
  try {
    const { duration_min, subject, notes } = req.body;
    const today = new Date().toISOString().slice(0, 10);
    await pool.query(
      'INSERT INTO study_sessions (user_id, duration_min, subject, notes, session_date) VALUES (?,?,?,?,?)',
      [req.user.id, duration_min || 25, subject || '', notes || '', today]
    );
    const streak = await userModel.updateStreak(req.user.id);
    res.json({ success: true, streak });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getStats = async (req, res) => {
  try {
    const [sessions] = await pool.query(
      `SELECT
         COUNT(*) AS total_sessions,
         COALESCE(SUM(duration_min),0) AS total_minutes,
         COALESCE(SUM(duration_min)/60,0) AS total_hours
       FROM study_sessions WHERE user_id = ?`,
      [req.user.id]
    );
    const [weekSessions] = await pool.query(
      `SELECT session_date, SUM(duration_min) AS minutes
       FROM study_sessions
       WHERE user_id = ? AND session_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
       GROUP BY session_date ORDER BY session_date`,
      [req.user.id]
    );
    const user = await userModel.findById(req.user.id);
    res.json({ success: true, stats: sessions[0], weekData: weekSessions, streak: user.streak });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getNotifications = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20',
      [req.user.id]
    );
    res.json({ success: true, notifications: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const markNotifRead = async (req, res) => {
  try {
    await pool.query('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [req.user.id]);
    res.json({ success: true, message: 'Notifications marked as read' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getProfile, updateProfile, uploadAvatar, changePassword, logSession, getStats, getNotifications, markNotifRead };
