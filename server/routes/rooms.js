// =============================================
// ROYAL SUITES - Room Routes
// =============================================

const express = require('express');
const router = express.Router();
const { Room, Order, ServiceRequest, Issue } = require('../models');
const auth = require('../middleware/auth');

// GET /api/rooms/:roomNo — guest fetches their room info + bill
router.get('/:roomNo', async (req, res) => {
  try {
    const roomNo = parseInt(req.params.roomNo);
    let room = await Room.findOne({ roomNo });
    if (!room) return res.status(404).json({ error: 'Room not found' });

    const [orders, services, issues] = await Promise.all([
      Order.find({ roomNo }).sort({ createdAt: -1 }),
      ServiceRequest.find({ roomNo }).sort({ createdAt: -1 }),
      Issue.find({ roomNo }).sort({ createdAt: -1 })
    ]);

    const orderTotal = orders.reduce((s, o) => s + o.total, 0);
    const serviceTotal = services.reduce((s, sv) => s + (sv.service.price || 0), 0);
    const roomCharge = room.roomRate * (room.nights || 1);

    res.json({
      room,
      orders,
      services,
      issues,
      bill: {
        roomCharge,
        orderTotal,
        serviceTotal,
        grand: roomCharge + orderTotal + serviceTotal
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/rooms — staff gets all rooms summary
router.get('/', auth, async (req, res) => {
  try {
    const rooms = await Room.find().sort({ roomNo: 1 });

    const summaries = await Promise.all(rooms.map(async (room) => {
      const [orders, services, issues] = await Promise.all([
        Order.find({ roomNo: room.roomNo }),
        ServiceRequest.find({ roomNo: room.roomNo }),
        Issue.find({ roomNo: room.roomNo })
      ]);
      const orderTotal = orders.reduce((s, o) => s + o.total, 0);
      const serviceTotal = services.reduce((s, sv) => s + (sv.service.price || 0), 0);
      const roomCharge = room.roomRate * (room.nights || 1);
      return {
        ...room.toObject(),
        orders,
        services,
        issues,
        bill: {
          roomCharge,
          orderTotal,
          serviceTotal,
          grand: roomCharge + orderTotal + serviceTotal
        },
        pendingOrders: orders.filter(o => o.status === 'pending').length,
        pendingServices: services.filter(s => s.status === 'pending').length,
        openIssues: issues.filter(i => i.status === 'open').length
      };
    }));

    res.json(summaries);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/rooms/:roomNo — staff sets guest info
router.put('/:roomNo', auth, async (req, res) => {
  try {
    const roomNo = parseInt(req.params.roomNo);
    const { guestName, checkIn, checkOut, roomRate, nights } = req.body;
    const room = await Room.findOneAndUpdate(
      { roomNo },
      { guestName, checkIn, checkOut, roomRate, nights, isOccupied: !!guestName, lastActivity: new Date() },
      { new: true }
    );
    res.json(room);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/rooms/:roomNo/checkout — staff clears room
router.delete('/:roomNo/checkout', auth, async (req, res) => {
  try {
    const roomNo = parseInt(req.params.roomNo);
    await Promise.all([
      Room.findOneAndUpdate({ roomNo }, {
        guestName: '', checkIn: null, checkOut: null, nights: 1,
        isOccupied: false, lastActivity: null
      }),
      Order.deleteMany({ roomNo }),
      ServiceRequest.deleteMany({ roomNo }),
      Issue.deleteMany({ roomNo })
    ]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/rooms/:roomNo/pay — guest pays and checks out
router.post('/:roomNo/pay', async (req, res) => {
  try {
    const roomNo = parseInt(req.params.roomNo);
    const { paymentId } = req.body;
    
    // Clear room data
    await Promise.all([
      Room.findOneAndUpdate({ roomNo }, {
        guestName: '', checkIn: null, checkOut: null, nights: 1,
        isOccupied: false, lastActivity: null
      }),
      Order.updateMany({ roomNo, status: { $ne: 'delivered' } }, { status: 'cancelled' }),
      ServiceRequest.updateMany({ roomNo, status: { $ne: 'completed' } }, { status: 'cancelled' })
    ]);

    const io = req.app.get('io');
    if (io) {
      io.to('staff').emit('room_update', { roomNo, action: 'paid_checkout', paymentId });
    }
    
    res.json({ success: true, message: 'Payment successful' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
