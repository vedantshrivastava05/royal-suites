// =============================================
// ROYAL SUITES - Auth Middleware
// =============================================

const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized - no token' });
  }
  const token = auth.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'royal_suites_super_secret_jwt_key_change_in_production_2024');
    req.staff = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Unauthorized - invalid token' });
  }
}

module.exports = authMiddleware;
