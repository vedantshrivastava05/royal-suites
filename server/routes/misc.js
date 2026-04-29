// =============================================
// ROYAL SUITES - QR Code & Catalog Routes
// =============================================

const express = require('express');
const router = express.Router();
const QRCode = require('qrcode');
const auth = require('../middleware/auth');
const { MENU, SERVICES, ISSUE_TYPES, ROOM_NUMBERS } = require('../catalog');

// GET /api/catalog — returns menu, services, issue types
router.get('/catalog', (req, res) => {
  res.json({ menu: MENU, services: SERVICES, issueTypes: ISSUE_TYPES, rooms: ROOM_NUMBERS });
});

// GET /api/qr/:roomNo — staff generates QR code PNG for a room
router.get('/qr/:roomNo', auth, async (req, res) => {
  try {
    const roomNo = parseInt(req.params.roomNo);
    if (!ROOM_NUMBERS.includes(roomNo)) {
      return res.status(404).json({ error: 'Room not found' });
    }
    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;
    const guestUrl = `${baseUrl}/guest?room=${roomNo}`;

    const qrBuffer = await QRCode.toBuffer(guestUrl, {
      type: 'png',
      width: 300,
      margin: 2,
      color: { dark: '#1C1A17', light: '#FFFEF9' }
    });

    res.set('Content-Type', 'image/png');
    res.set('Content-Disposition', `inline; filename="room-${roomNo}-qr.png"`);
    res.send(qrBuffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'QR generation failed' });
  }
});

// GET /api/qr/:roomNo/url — returns just the URL (for frontend QR lib)
router.get('/qr/:roomNo/url', auth, (req, res) => {
  const roomNo = parseInt(req.params.roomNo);
  const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;
  res.json({ url: `${baseUrl}/guest?room=${roomNo}`, roomNo });
});

// GET /api/health — deployment health check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', hotel: process.env.HOTEL_NAME || 'Royal Suites', ts: new Date() });
});

// GET /api/stats — staff dashboard stats
router.get('/stats', auth, async (req, res) => {
  try {
    const { Room, Order, ServiceRequest, Issue } = require('../models');
    const [rooms, orders, services, issues] = await Promise.all([
      Room.find(),
      Order.find(),
      ServiceRequest.find(),
      Issue.find()
    ]);
    const totalRevenue = await Promise.all(rooms.map(async r => {
      const os = await Order.find({ roomNo: r.roomNo });
      const ss = await ServiceRequest.find({ roomNo: r.roomNo });
      const oT = os.reduce((s, o) => s + o.total, 0);
      const sT = ss.reduce((s, sv) => s + (sv.service.price || 0), 0);
      return r.roomRate * (r.nights || 1) + oT + sT;
    }));
    res.json({
      occupied: rooms.filter(r => r.isOccupied).length,
      totalRooms: rooms.length,
      pendingOrders: orders.filter(o => o.status === 'pending').length,
      openIssues: issues.filter(i => i.status === 'open').length,
      pendingServices: services.filter(s => s.status === 'pending').length,
      totalRevenue: totalRevenue.reduce((a, b) => a + b, 0)
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
