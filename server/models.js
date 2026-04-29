// =============================================
// ROYAL SUITES - Mongoose Models
// =============================================

const mongoose = require('mongoose');

// ---- Room Model ----
const roomSchema = new mongoose.Schema({
  roomNo: { type: Number, required: true, unique: true },
  floor: { type: Number },
  roomRate: { type: Number, default: 3500 },
  guestName: { type: String, default: '' },
  checkIn: { type: Date },
  checkOut: { type: Date },
  nights: { type: Number, default: 1 },
  isOccupied: { type: Boolean, default: false },
  lastActivity: { type: Date }
}, { timestamps: true });

roomSchema.virtual('totalBill').get(function () {
  return this.roomRate * (this.nights || 1);
});

// ---- Order Item Sub-schema ----
const orderItemSchema = new mongoose.Schema({
  itemId: String,
  name: String,
  price: Number,
  qty: Number,
  emoji: String,
  category: String
}, { _id: false });

// ---- Order Model ----
const orderSchema = new mongoose.Schema({
  orderId: { type: String, unique: true },
  roomNo: { type: Number, required: true, index: true },
  items: [orderItemSchema],
  note: { type: String, default: '' },
  total: { type: Number, required: true },
  status: {
    type: String,
    enum: ['pending', 'processing', 'delivered', 'cancelled'],
    default: 'pending'
  }
}, { timestamps: true });

orderSchema.pre('save', function (next) {
  if (!this.orderId) {
    this.orderId = 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4).toUpperCase();
  }
  next();
});

// ---- Service Request Model ----
const serviceSchema = new mongoose.Schema({
  serviceId: { type: String, unique: true },
  roomNo: { type: Number, required: true, index: true },
  service: {
    id: String,
    name: String,
    emoji: String,
    price: { type: Number, default: 0 },
    description: String
  },
  note: { type: String, default: '' },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'cancelled'],
    default: 'pending'
  }
}, { timestamps: true });

serviceSchema.pre('save', function (next) {
  if (!this.serviceId) {
    this.serviceId = 'SVC-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4).toUpperCase();
  }
  next();
});

// ---- Issue Model ----
const issueSchema = new mongoose.Schema({
  issueId: { type: String, unique: true },
  roomNo: { type: Number, required: true, index: true },
  issueType: { type: String, required: true },
  description: { type: String, default: '' },
  status: {
    type: String,
    enum: ['open', 'in-progress', 'resolved'],
    default: 'open'
  }
}, { timestamps: true });

issueSchema.pre('save', function (next) {
  if (!this.issueId) {
    this.issueId = 'ISS-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4).toUpperCase();
  }
  next();
});

// ---- Staff Model ----
const staffSchema = new mongoose.Schema({
  staffId: { type: String, unique: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['admin', 'manager', 'housekeeping', 'restaurant'], default: 'manager' },
  passwordHash: { type: String, required: true },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date }
}, { timestamps: true });

module.exports = {
  Room: mongoose.model('Room', roomSchema),
  Order: mongoose.model('Order', orderSchema),
  ServiceRequest: mongoose.model('ServiceRequest', serviceSchema),
  Issue: mongoose.model('Issue', issueSchema),
  Staff: mongoose.model('Staff', staffSchema)
};
