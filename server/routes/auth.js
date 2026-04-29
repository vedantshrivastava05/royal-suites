// =============================================
// ROYAL SUITES - Auth Routes
// =============================================

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Staff } = require('../models');

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { staffId, password } = req.body;
    if (!staffId || !password) {
      return res.status(400).json({ error: 'staffId and password required' });
    }

    const staff = await Staff.findOne({ staffId, isActive: true });
    if (!staff) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, staff.passwordHash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    staff.lastLogin = new Date();
    await staff.save();

    const token = jwt.sign(
      { staffId: staff.staffId, name: staff.name, role: staff.role },
      process.env.JWT_SECRET || 'royal_suites_super_secret_jwt_key_change_in_production_2024',
      { expiresIn: '12h' }
    );

    res.json({
      token,
      staff: { staffId: staff.staffId, name: staff.name, role: staff.role }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
