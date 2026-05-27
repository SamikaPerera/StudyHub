const { verifyToken } = require('../utils/jwtUtils');
const { pool }        = require('../config/db');

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Not authorised – no token' });
    }

    const token   = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    const [rows] = await pool.query(
      'SELECT id, name, email, avatar, role, streak, last_study FROM users WHERE id = ? AND is_active = 1',
      [decoded.id]
    );

    if (!rows.length) {
      return res.status(401).json({ success: false, message: 'User not found or deactivated' });
    }

    req.user = rows[0];
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Token invalid or expired' });
  }
};

module.exports = { protect };
