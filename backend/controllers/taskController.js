const taskModel = require('../models/taskModel');
const { validationResult } = require('express-validator');

const list = async (req, res) => {
  try {
    const tasks = await taskModel.getAll(req.user.id, req.query);
    const stats = await taskModel.getStats(req.user.id);
    res.json({ success: true, tasks, stats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const get = async (req, res) => {
  try {
    const task = await taskModel.getById(req.params.id, req.user.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    res.json({ success: true, task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const create = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ success: false, errors: errors.array() });
  try {
    const id   = await taskModel.create(req.user.id, req.body);
    const task = await taskModel.getById(id, req.user.id);
    res.status(201).json({ success: true, task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const existing = await taskModel.getById(req.params.id, req.user.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Task not found' });
    await taskModel.update(req.params.id, req.user.id, req.body);
    const task = await taskModel.getById(req.params.id, req.user.id);
    res.json({ success: true, task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const existing = await taskModel.getById(req.params.id, req.user.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Task not found' });
    await taskModel.remove(req.params.id, req.user.id);
    res.json({ success: true, message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { list, get, create, update, remove };
