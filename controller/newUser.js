const { Op } = require('sequelize');
const bcrypt = require('bcrypt');
const User = require('../models/newUser');

exports.newUser = async (req, res) => {
  try {
    const { userName, userEmail, userPhone, userPassword } = req.body;

    if (![userName, userEmail, userPhone, userPassword].every((v) => typeof v === 'string' && v.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, phone and password are required.'
      });
    }

    const name = userName.trim();
    const email = userEmail.trim().toLowerCase();
    const phone = userPhone.trim();

    if (name.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Name must contain at least 2 characters.'
      });
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid email address.'
      });
    }

    if (!/^\d{10,15}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid phone number (10–15 digits).'
      });
    }

    if (userPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters.'
      });
    }

    const duplicate = await User.findOne({
      where: {
        [Op.or]: [{ userEmail: email }, { userPhone: phone }]
      }
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: 'Email or phone number already exists. Kindly log in.'
      });
    }

    await User.create({
      userName: name,
      userEmail: email,
      userPhone: phone,
      userPassword: await bcrypt.hash(userPassword, 12),
      role: 'customer',
      status: true
    });

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.'
    });
  } catch (error) {
    console.error('Registration error:', error);

    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        success: false,
        message: 'Email or phone number already exists.'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to create account.'
    });
  }
};
