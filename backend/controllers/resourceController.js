const resourceModel = require('../models/resourceModel');
const path          = require('path');
const fs            = require('fs');
const { validationResult } = require('express-validator');

const list = async (req, res) => {
  try {
    const resources = await resourceModel.getAll(req.user.id, req.query);
    res.json({ success: true, resources });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const get = async (req, res) => {
  try {
    const resource = await resourceModel.getById(req.params.id, req.user.id);
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });
    res.json({ success: true, resource });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const create = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    if (req.file) fs.unlinkSync(req.file.path);
    return res.status(422).json({ success: false, errors: errors.array() });
  }
  try {
    const data = { ...req.body };
    if (req.file) {
      data.file_path  = req.file.path.replace(/\\/g, '/');
      data.file_name  = req.file.originalname;
      data.file_size  = req.file.size;
      data.type       = data.type || 'pdf';
    }
    const id       = await resourceModel.create(req.user.id, data);
    const resource = await resourceModel.getById(id, req.user.id);
    res.status(201).json({ success: true, resource });
  } catch (err) {
    if (req.file) fs.unlinkSync(req.file.path);
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const existing = await resourceModel.getById(req.params.id, req.user.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Resource not found' });
    await resourceModel.update(req.params.id, req.user.id, req.body);
    const resource = await resourceModel.getById(req.params.id, req.user.id);
    res.json({ success: true, resource });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const existing = await resourceModel.getById(req.params.id, req.user.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Resource not found' });
    await resourceModel.remove(req.params.id, req.user.id);
    res.json({ success: true, message: 'Resource deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const download = async (req, res) => {
  try {
    const resource = await resourceModel.getById(req.params.id, req.user.id);
    if (!resource || !resource.file_path) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }
    const abs = path.join(__dirname, '..', resource.file_path);
    if (!fs.existsSync(abs)) return res.status(404).json({ success: false, message: 'File missing on server' });
    await resourceModel.incrementDownloads(req.params.id);
    res.download(abs, resource.file_name || 'download');
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { list, get, create, update, remove, download };
