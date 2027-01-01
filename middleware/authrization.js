const jwt = require('jsonwebtoken');
const User = require('../models/newUser');

exports.authenticate = async (req, res, next) => {
  try {
    const header = req.get('Authorization') || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : header;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token required.'
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not configured');
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findByPk(payload.userId, {
      attributes: { exclude: ['userPassword'] }
    });

    if (!user || !user.status) {
      return res.status(401).json({
        success: false,
        message: 'Account not found or inactive.'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token.'
    });
  }
};
