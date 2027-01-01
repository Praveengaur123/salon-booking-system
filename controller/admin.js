const bcrypt = require('bcrypt');
const { Op } = require('sequelize');
const User = require('../models/newUser');
const Appointment = require('../models/appointment');
const Service = require('../models/service');
const Staff = require('../models/staff');

exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalAppointments,
      totalServices,
      totalStaff,
      bookedAppointments,
      cancelledAppointments
    ] = await Promise.all([
      User.count({ where: { role: 'customer' } }),
      Appointment.count(),
      Service.count({ where: { isActive: true } }),
      Staff.count(),
      Appointment.count({ where: { status: 'booked' } }),
      Appointment.count({ where: { status: 'cancelled' } })
    ]);

    return res.json({
      totalUsers,
      totalAppointments,
      totalServices,
      totalStaff,
      bookedAppointments,
      cancelledAppointments
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Could not load dashboard.' });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['userPassword'] },
      order: [['createdAt', 'DESC']]
    });
    return res.json(users);
  } catch (e) {
    return res.status(500).json({ message: 'Could not load users.' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    if (Number(req.params.id) === req.user.id) {
      return res.status(400).json({ message: 'You cannot delete your own admin account.' });
    }

    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    await user.destroy();
    return res.json({ success: true, message: 'User deleted.' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Could not delete user.' });
  }
};

exports.getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.findAll({
      include: [User, Service, Staff],
      order: [['appointment_date', 'DESC']]
    });
    return res.json(appointments);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Could not load appointments.' });
  }
};

exports.getService = async (req, res) => {
  try {
    const services = await Service.findAll({
      where: { isActive: true },
      include: [{ model: Staff, through: { attributes: [] } }]
    });
    return res.json({ services });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Could not load services.' });
  }
};

exports.getStaff = async (req, res) => {
  try {
    const [service, staff] = await Promise.all([
      Service.findAll({
        where: { isActive: true },
        attributes: ['id', 'service_name']
      }),
      Staff.findAll({
        include: [
          { model: User, attributes: ['id', 'userName', 'userEmail'] },
          { model: Service, through: { attributes: [] }, attributes: ['id', 'service_name'] }
        ]
      })
    ]);

    return res.json({ service, staff });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Could not load staff.' });
  }
};

exports.addStaff = async (req, res) => {
  try {
    const {
      userName,
      userEmail,
      userPhone,
      userPassword,
      specialization,
      available_from,
      available_to,
      serviceIds = []
    } = req.body;

    if (
      !userName ||
      !userEmail ||
      !userPhone ||
      !userPassword ||
      !Array.isArray(serviceIds) ||
      !serviceIds.length
    ) {
      return res.status(400).json({ message: 'Staff details and at least one service are required.' });
    }

    const email = userEmail.trim().toLowerCase();
    const duplicate = await User.findOne({
      where: {
        [Op.or]: [{ userEmail: email }, { userPhone: String(userPhone) }]
      }
    });

    if (duplicate) {
      return res.status(409).json({ message: 'Email or phone already exists.' });
    }

    const services = await Service.findAll({
      where: { id: serviceIds, isActive: true }
    });

    if (services.length !== new Set(serviceIds.map(Number)).size) {
      return res.status(400).json({ message: 'One or more selected services are invalid.' });
    }

    const user = await User.create({
      userName: userName.trim(),
      userEmail: email,
      userPhone: String(userPhone),
      userPassword: await bcrypt.hash(userPassword, 12),
      role: 'staff',
      status: true
    });

    const staff = await Staff.create({
      userId: user.id,
      staffName: user.userName,
      specialization: specialization || null,
      available_from: available_from || '09:00:00',
      available_to: available_to || '18:00:00'
    });

    await staff.setServices(services);

    return res.status(201).json({
      success: true,
      message: 'Staff account created and services assigned.',
      staff
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Could not create staff account.' });
  }
};

exports.assignStaffServices = async (req, res) => {
  try {
    const staff = await Staff.findByPk(req.params.id);
    if (!staff) {
      return res.status(404).json({ message: 'Staff not found.' });
    }

    const services = await Service.findAll({
      where: { id: req.body.serviceIds || [], isActive: true }
    });

    await staff.setServices(services);
    return res.json({ success: true, message: 'Staff services updated.' });
  } catch (e) {
    return res.status(400).json({ message: 'Could not assign services.' });
  }
};

exports.updateAppointmentStatus = async (req, res) => {
  try {
    const allowed = ['booked', 'completed', 'cancelled'];
    if (!allowed.includes(req.body.status)) {
      return res.status(400).json({ message: 'Invalid appointment status.' });
    }

    const appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' });
    }

    await appointment.update({ status: req.body.status });
    return res.json({ success: true, appointment });
  } catch (e) {
    return res.status(500).json({ message: 'Could not update appointment.' });
  }
};
