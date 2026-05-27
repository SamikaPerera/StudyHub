const scheduleModel = require('../models/scheduleModel');
const { validationResult } = require('express-validator');

const list = async (req, res) => {
  try {
    const schedules = await scheduleModel.getAll(req.user.id, req.query.day);
    res.json({ success: true, schedules });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const get = async (req, res) => {
  try {
    const schedule = await scheduleModel.getById(req.params.id, req.user.id);
    if (!schedule) return res.status(404).json({ success: false, message: 'Schedule not found' });
    res.json({ success: true, schedule });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const create = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ success: false, errors: errors.array() });
  try {
    const id       = await scheduleModel.create(req.user.id, req.body);
    const schedule = await scheduleModel.getById(id, req.user.id);
    res.status(201).json({ success: true, schedule });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const existing = await scheduleModel.getById(req.params.id, req.user.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Schedule not found' });
    await scheduleModel.update(req.params.id, req.user.id, req.body);
    const schedule = await scheduleModel.getById(req.params.id, req.user.id);
    res.json({ success: true, schedule });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const existing = await scheduleModel.getById(req.params.id, req.user.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Schedule not found' });
    await scheduleModel.remove(req.params.id, req.user.id);
    res.json({ success: true, message: 'Schedule deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { list, get, create, update, remove };
