const noteModel = require('../models/noteModel');
const { validationResult } = require('express-validator');

const list = async (req, res) => {
  try {
    const notes = await noteModel.getAll(req.user.id, req.query);
    const categories = await noteModel.getCategories(req.user.id);
    res.json({ success: true, notes, categories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const get = async (req, res) => {
  try {
    const note = await noteModel.getById(req.params.id, req.user.id);
    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });
    res.json({ success: true, note });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const create = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ success: false, errors: errors.array() });
  try {
    const id   = await noteModel.create(req.user.id, req.body);
    const note = await noteModel.getById(id, req.user.id);
    res.status(201).json({ success: true, note });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const existing = await noteModel.getById(req.params.id, req.user.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Note not found' });
    await noteModel.update(req.params.id, req.user.id, req.body);
    const note = await noteModel.getById(req.params.id, req.user.id);
    res.json({ success: true, note });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const existing = await noteModel.getById(req.params.id, req.user.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Note not found' });
    await noteModel.remove(req.params.id, req.user.id);
    res.json({ success: true, message: 'Note deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { list, get, create, update, remove };
