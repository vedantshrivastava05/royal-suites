// =============================================
// ROYAL SUITES - Service Request Routes
// =============================================

const express = require('express');
const router = express.Router();
const { ServiceRequest, Room } = require('../models');
const auth = require('../middleware/auth');

// POST /api/services — guest requests a service
router.post('/', async (req, res) => {
  try {
    const { roomNo, service, note } = req.body;
    if (!roomNo || !service) {
      return res.status(400).json({ error: 'roomNo and service required' });
    }

    const room = await Room.findOne({ roomNo });
    if (!room) return res.status(404).json({ error: 'Room not found' });

    const svcReq = new ServiceRequest({ roomNo, service, note });
    await svcReq.save();

    await Room.findOneAndUpdate({ roomNo }, { lastActivity: new Date() });

    const io = req.app.get('io');
    if (io) {
      io.to('staff').emit('new_service', { roomNo, service: svcReq });
      io.to(`room_${roomNo}`).emit('service_update', { service: svcReq });
    }

    res.status(201).json(svcReq);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH /api/services/:id/status — staff updates status
router.patch('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const svc = await ServiceRequest.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!svc) return res.status(404).json({ error: 'Service request not found' });

    const io = req.app.get('io');
    if (io) {
      io.to('staff').emit('service_status_changed', { service: svc });
      io.to(`room_${svc.roomNo}`).emit('service_update', { service: svc });
    }

    res.json(svc);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
