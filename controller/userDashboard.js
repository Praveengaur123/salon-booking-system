const User = require('../models/newUser');
const Appointment = require('../models/appointment');
const Service = require('../models/service');
const Staff = require('../models/staff');

exports.getUser = async (req, res) => {
  try {
  

    if (!req.user || !req.user.id) {
      return res.status(401).json({
        message: "Invalid authentication. Please log in again."
      });
    }

    const userData = await User.findByPk(req.user.id, {
      attributes: {
        exclude: ["userPassword"]
      }
    });

    // console.log("Dashboard user:", userData?.toJSON());

    if (!userData) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    return res.status(200).json({
      success: true,
      userData
    });

  } catch (error) {
    console.error("Dashboard error:", error);

    return res.status(500).json({
      message: "Could not load dashboard."
    });
  }
};

exports.profileManagement = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['userPassword'] }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.json({ userData: user });
  } catch (error) {
    return res.status(500).json({ message: 'Could not load profile.' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    const { userName, userPhone } = req.body;

    if (!userName || !userPhone || !/^\d{10,15}$/.test(String(userPhone))) {
      return res.status(400).json({ message: 'Valid name and phone are required.' });
    }

    await user.update({
      userName: String(userName).trim(),
      userPhone: String(userPhone).trim()
    });

    return res.json({ success: true, message: 'Profile updated.' });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ message: 'Phone number already exists.' });
    }

    return res.status(500).json({ message: 'Could not update profile.' });
  }
};

exports.getMyAppointments = async (req, res) => {
  try {
    const where = req.user.role === 'staff' ? {} : { userId: req.user.id };

    if (req.user.role === 'staff') {
      const staff = await Staff.findOne({ where: { userId: req.user.id } });
      if (!staff) {
        return res.json({ appointments: [] });
      }
      where.staffId = staff.id;
    }

    const appointments = await Appointment.findAll({
      where,
      include: [Service, Staff],
      order: [
        ['appointment_date', 'DESC'],
        ['appointment_time', 'DESC']
      ]
    });

    return res.json({ appointments });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Could not load appointments.' });
  }
};

exports.notAuthorised = (req, res) =>
  res.status(401).json({ success: false, message: 'Not authorised.' });
