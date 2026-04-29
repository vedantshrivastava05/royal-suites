// =============================================
// ROYAL SUITES - Order Routes
// =============================================

const express = require('express');
const router = express.Router();
const { Order, Room } = require('../models');
const auth = require('../middleware/auth');

// POST /api/orders — guest places an order
router.post('/', async (req, res) => {
  try {
    const { roomNo, items, note } = req.body;
    if (!roomNo || !items || !items.length) {
      return res.status(400).json({ error: 'roomNo and items required' });
    }

    const room = await Room.findOne({ roomNo });
    if (!room) return res.status(404).json({ error: 'Room not found' });

    const total = items.reduce((s, i) => s + (i.price * i.qty), 0);
    const order = new Order({ roomNo, items, note, total });
    await order.save();

    // Update room lastActivity
    await Room.findOneAndUpdate({ roomNo }, { lastActivity: new Date() });

    // Emit socket event — attached in index.js
    const io = req.app.get('io');
    if (io) {
      io.to('staff').emit('new_order', { roomNo, order });
      io.to(`room_${roomNo}`).emit('order_update', { order });
    }

    res.status(201).json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH /api/orders/:id/status — staff updates order status
router.patch('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!order) return res.status(404).json({ error: 'Order not found' });

    const io = req.app.get('io');
    if (io) {
      io.to('staff').emit('order_status_changed', { order });
      io.to(`room_${order.roomNo}`).emit('order_update', { order });
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
