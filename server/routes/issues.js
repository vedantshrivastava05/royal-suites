// =============================================
// ROYAL SUITES - Issue Routes
// =============================================

const express = require('express');
const router = express.Router();
const { Issue, Room } = require('../models');
const auth = require('../middleware/auth');

// POST /api/issues — guest reports an issue
router.post('/', async (req, res) => {
  try {
    const { roomNo, issueType, description } = req.body;
    if (!roomNo || !issueType) {
      return res.status(400).json({ error: 'roomNo and issueType required' });
    }

    const room = await Room.findOne({ roomNo });
    if (!room) return res.status(404).json({ error: 'Room not found' });

    const issue = new Issue({ roomNo, issueType, description });
    await issue.save();

    await Room.findOneAndUpdate({ roomNo }, { lastActivity: new Date() });

    const io = req.app.get('io');
    if (io) {
      io.to('staff').emit('new_issue', { roomNo, issue });
      io.to(`room_${roomNo}`).emit('issue_update', { issue });
    }

    res.status(201).json(issue);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH /api/issues/:id/status — staff resolves issue
router.patch('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const issue = await Issue.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!issue) return res.status(404).json({ error: 'Issue not found' });

    const io = req.app.get('io');
    if (io) {
      io.to('staff').emit('issue_status_changed', { issue });
      io.to(`room_${issue.roomNo}`).emit('issue_update', { issue });
    }

    res.json(issue);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
