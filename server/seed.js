// =============================================
// ROYAL SUITES - Database Seed Script
// Run: node server/seed.js
// =============================================

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { Room, Order, ServiceRequest, Issue, Staff } = require('./models');
const { ROOM_NUMBERS } = require('./catalog');

async function seed() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/royal_suites';
  await mongoose.connect(uri);
  console.log('[Seed] Connected to MongoDB');

  // Clear existing
  await Promise.all([
    Room.deleteMany({}),
    Order.deleteMany({}),
    ServiceRequest.deleteMany({}),
    Issue.deleteMany({}),
    Staff.deleteMany({})
  ]);
  console.log('[Seed] Cleared existing data');

  // Seed rooms
  await Room.insertMany(ROOM_NUMBERS.map(roomNo => ({
    roomNo,
    floor: Math.floor(roomNo / 100),
    roomRate: [3500, 4500, 6000][Math.floor(roomNo / 100) - 1] || 3500,
    guestName: roomNo === 101 ? 'Arjun Sharma' : roomNo === 202 ? 'Priya Mehta' : '',
    checkIn: roomNo === 101 ? new Date('2024-12-20') : roomNo === 202 ? new Date('2024-12-19') : null,
    checkOut: roomNo === 101 ? new Date('2024-12-23') : roomNo === 202 ? new Date('2024-12-22') : null,
    nights: roomNo === 101 ? 3 : roomNo === 202 ? 3 : 1,
    isOccupied: [101, 202].includes(roomNo),
    lastActivity: [101, 202].includes(roomNo) ? new Date() : null
  })));
  console.log('[Seed] Rooms seeded');

  // Seed demo orders for room 101
  await Order.create({
    roomNo: 101,
    items: [
      { itemId: 'f1', name: 'Club Sandwich', price: 320, qty: 2, emoji: '🥪', category: 'food' },
      { itemId: 'b2', name: 'Cold Coffee', price: 120, qty: 1, emoji: '☕', category: 'beverages' }
    ],
    note: 'Extra mayo please',
    total: 760,
    status: 'delivered'
  });

  await Order.create({
    roomNo: 101,
    items: [{ itemId: 'f4', name: 'Margherita Pizza', price: 450, qty: 1, emoji: '🍕', category: 'food' }],
    note: '',
    total: 450,
    status: 'pending'
  });

  // Seed demo service for room 101
  await ServiceRequest.create({
    roomNo: 101,
    service: { id: 's2', name: 'Room Cleaning', emoji: '🧹', price: 0, description: 'Request housekeeping now' },
    note: 'After 2pm please',
    status: 'completed'
  });

  // Seed demo issue for room 202
  await Issue.create({
    roomNo: 202,
    issueType: 'WiFi not connecting',
    description: 'Cannot connect to hotel WiFi since this morning',
    status: 'open'
  });

  // Seed staff accounts
  const defaultPass = process.env.STAFF_DEFAULT_PASSWORD || 'staff2024';
  const hash = await bcrypt.hash(defaultPass, 10);

  await Staff.insertMany([
    { staffId: 'STAFF001', name: 'Hotel Manager', role: 'admin', passwordHash: hash },
    { staffId: 'STAFF002', name: 'Restaurant Team', role: 'restaurant', passwordHash: hash },
    { staffId: 'STAFF003', name: 'Housekeeping', role: 'housekeeping', passwordHash: hash }
  ]);
  console.log('[Seed] Staff accounts created (password:', defaultPass, ')');

  console.log('[Seed] ✅ Done! Demo data ready.');
  process.exit(0);
}

seed().catch(err => {
  console.error('[Seed] Error:', err);
  process.exit(1);
});
