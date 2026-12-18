const express = require('express');
const mongoose = require('mongoose');
const Task = require('../models/task');

const router = express.Router();

// Reject malformed ids before they reach MongoDB
const validateId = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid task id' });
  }
  next();
};

// Express 5 forwards errors from async handlers to the error middleware
// in server.js automatically, so no try/catch is needed in each route.

// GET all tasks
router.get('/', async (req, res) => {
  const tasks = await Task.find().sort({ createdAt: -1 });
  res.json(tasks);
});

// CREATE a task
router.post('/', async (req, res) => {
  const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
  if (!title) {
    return res.status(400).json({ message: 'Title is required' });
  }

  const savedTask = await Task.create({ title });
  res.status(201).json(savedTask);
});

// UPDATE a task (only title and completed can be changed)
router.put('/:id', validateId, async (req, res) => {
  const updates = {};
  if (typeof req.body.title === 'string') updates.title = req.body.title.trim();
  if (typeof req.body.completed === 'boolean') updates.completed = req.body.completed;

  const updatedTask = await Task.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true
  });

  if (!updatedTask) {
    return res.status(404).json({ message: 'Task not found' });
  }
  res.json(updatedTask);
});

// DELETE a task
router.delete('/:id', validateId, async (req, res) => {
  const deletedTask = await Task.findByIdAndDelete(req.params.id);

  if (!deletedTask) {
    return res.status(404).json({ message: 'Task not found' });
  }
  res.json({ message: 'Task deleted' });
});

module.exports = router;
