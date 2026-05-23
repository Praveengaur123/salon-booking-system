const User = require('../models/newUser');
const Appointment = require('../models/appointment');
const Service = require('../models/service');
const Staff = require('../models/staff');

exports.getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const totalAppointments = await Appointment.count();
    const totalServices = await Service.count();
    const totalStaff = await Staff.count();

    const bookedAppointments = await Appointment.count({
      where: {
        status: 'booked'
      }
    });

    const cancelledAppointments = await Appointment.count({
      where: {
        status: 'cancelled'
      }
    });

    res.status(200).json({
      totalUsers,
      totalAppointments,
      totalServices,
      totalStaff,
      bookedAppointments,
      cancelledAppointments
    });
  } catch (err) {
    res.status(500).json(err);
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: {
        exclude: ['password']
      }
    });

    res.status(200).json(users);
  } catch (err) {
    res.status(500).json(err);
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    await user.destroy();

    res.status(200).json({
      message: 'User deleted successfully'
    });
  } catch (err) {
    res.status(500).json(err);
  }
};

exports.getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.findAll({
      include: [User, Service, Staff]
    });

    res.status(200).json(appointments);
  } catch (err) {
    res.status(500).json(err);
  }
};