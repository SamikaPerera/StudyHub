const userModel = require('../models/userModel');
const { pool }  = require('../config/db');

const getDashboardStats = async (req, res) => {
  try {
    const [[users]]    = await pool.query('SELECT COUNT(*) AS total FROM users WHERE role="student"');
    const [[notes]]    = await pool.query('SELECT COUNT(*) AS total FROM notes');
    const [[tasks]]    = await pool.query('SELECT COUNT(*) AS total FROM tasks');
    const [[resources]]= await pool.query('SELECT COUNT(*) AS total FROM resources');
    const [[sessions]] = await pool.query('SELECT COUNT(*) AS total, COALESCE(SUM(duration_min),0) AS minutes FROM study_sessions');
    const [recentUsers]= await pool.query(
      'SELECT id, name, email, avatar, streak, last_login, created_at FROM users WHERE role="student" ORDER BY created_at DESC LIMIT 5'
    );
    const [dailySignups] = await pool.query(
      `SELECT DATE(created_at) AS date, COUNT(*) AS count
       FROM users WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
       GROUP BY DATE(created_at) ORDER BY date`
    );

    res.json({
      success: true,
      stats: {
        users:     users.total,
        notes:     notes.total,
        tasks:     tasks.total,
        resources: resources.total,
        sessions:  sessions.total,
        studyMin:  sessions.minutes,
      },
      recentUsers,
      dailySignups,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const listUsers = async (req, res) => {
  try {
    const users = await userModel.getAll();
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const toggleUser = async (req, res) => {
  try {
    await userModel.toggleActive(req.params.id);
    res.json({ success: true, message: 'User status toggled' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    if (String(req.params.id) === String(req.user.id)) {
      return res.status(400).json({ success: false, message: 'Cannot delete yourself' });
    }
    await userModel.remove(req.params.id);
    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const listResources = async (req, res) => {
  try {
    const [resources] = await pool.query(
      `SELECT r.*, u.name AS owner_name FROM resources r
       JOIN users u ON r.user_id = u.id ORDER BY r.created_at DESC`
    );
    res.json({ success: true, resources });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getDashboardStats, listUsers, toggleUser, deleteUser, listResources };
