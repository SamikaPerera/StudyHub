const bcrypt           = require('bcryptjs');
const { validationResult } = require('express-validator');
const userModel        = require('../models/userModel');
const { generateToken } = require('../utils/jwtUtils');

const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ success: false, errors: errors.array() });

  try {
    const { name, email, password } = req.body;

    const existing = await userModel.findByEmail(email);
    if (existing) return res.status(409).json({ success: false, message: 'Email already registered' });

    const hashed = await bcrypt.hash(password, 10);
    const id     = await userModel.create({ name, email, password: hashed });
    const user   = await userModel.findById(id);
    const token  = generateToken({ id: user.id, role: user.role });

    res.status(201).json({ success: true, token, user });
  } catch (err) {
    console.error('register error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ success: false, errors: errors.array() });

  try {
    const { email, password, rememberMe } = req.body;

    const user = await userModel.findByEmail(email);
    if (!user || !user.is_active) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    await userModel.updateLastLogin(user.id);

    const token = generateToken({ id: user.id, role: user.role }, !!rememberMe);
    const { password: _pw, ...safeUser } = user;

    res.json({ success: true, token, user: safeUser });
  } catch (err) {
    console.error('login error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await userModel.findById(req.user.id);
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { register, login, getMe };
