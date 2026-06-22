const jwt = require('jsonwebtoken');

const JWT_SECRET = 'placement_secret_key_12345'; // Hardcoded for convenience and simple setup

const authMiddleware = {
  verifyToken: (req, res, next) => {
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'Access token missing' });
    }

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) {
        return res.status(401).json({ error: 'Invalid or expired token' });
      }
      req.user = decoded;
      next();
    });
  },

  requireRole: (role) => {
    return (req, res, next) => {
      if (!req.user) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      if (req.user.role !== role) {
        return res.status(403).json({ error: `Forbidden: Requires ${role} role` });
      }
      next();
    };
  },

  JWT_SECRET
};

module.exports = authMiddleware;
