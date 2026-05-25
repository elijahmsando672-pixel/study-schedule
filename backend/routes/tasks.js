const express = require('express');
const { Op } = require('sequelize');
const Task = require('../models/Task');
const StudySession = require('../models/StudySession');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const { status, priority, subject, date, startDate, endDate } = req.query;
    
    const where = { userId: req.user.id };
    
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (subject) where.subject = subject;
    if (date) where.date = date;
    if (startDate && endDate) {
      where.date = { [Op.between]: [startDate, endDate] };
    }

    const tasks = await Task.findAll({ 
      where,
      order: [['date', 'ASC'], ['startTime', 'ASC']]
    });
    
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findOne({ 
      where: { 
        id: req.params.id, 
        userId: req.user.id 
      }
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const task = await Task.create({
      ...req.body,
      userId: req.user.id
    });

    res.status(201).json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    let task = await Task.findOne({ 
      where: { 
        id: req.params.id, 
        userId: req.user.id 
      }
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await task.update(req.body);
    await task.reload();

    if (task.status === 'completed' && !task.completedAt) {
      await task.update({ completedAt: new Date() });
    }

    const updated = await Task.findByPk(task.id);
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findOne({ 
      where: { 
        id: req.params.id, 
        userId: req.user.id 
      }
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await Task.destroy({ where: { id: req.params.id } });
    
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:id/start', async (req, res) => {
  try {
    const task = await Task.findOne({ 
      where: { 
        id: req.params.id, 
        userId: req.user.id 
      }
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const session = await StudySession.create({
      userId: req.user.id,
      taskId: task.id,
      title: task.title,
      subject: task.subject,
      duration: task.duration
    });

    await task.update({ status: 'in-progress' });

    res.json({ session, task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:id/complete', async (req, res) => {
  try {
    const task = await Task.findOne({ 
      where: { 
        id: req.params.id, 
        userId: req.user.id 
      }
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await task.update({ 
      status: 'completed',
      completedAt: new Date()
    });

    if (task.isRecurring && task.recurrencePattern) {
      const nextDate = getNextRecurrenceDate(task.date, task.recurrencePattern);
      const endDate = task.recurrenceEndDate;

      if (!endDate || nextDate <= endDate) {
        await Task.create({
          userId: task.userId,
          title: task.title,
          subject: task.subject,
          description: task.description,
          date: nextDate,
          startTime: task.startTime,
          endTime: task.endTime,
          duration: task.duration,
          priority: task.priority,
          status: 'pending',
          notes: task.notes,
          isRecurring: true,
          recurrencePattern: task.recurrencePattern,
          recurrenceEndDate: task.recurrenceEndDate,
          recurrenceParentId: task.id,
        });
      }
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

function getNextRecurrenceDate(currentDate, pattern) {
  const date = new Date(currentDate);
  switch (pattern) {
    case 'daily':
      date.setDate(date.getDate() + 1);
      break;
    case 'weekly':
      date.setDate(date.getDate() + 7);
      break;
    case 'biweekly':
      date.setDate(date.getDate() + 14);
      break;
    case 'monthly':
      date.setMonth(date.getMonth() + 1);
      break;
  }
  return date.toISOString().split('T')[0];
}

module.exports = router;