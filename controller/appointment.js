const { Op } = require('sequelize');
const Appointment = require('../models/appointment');
const Service = require('../models/service');
const Staff = require('../models/staff');

const minutes = (value) => {
  const [h, m] = String(value).split(':').map(Number);
  return h * 60 + m;
};

async function ensureSlotAvailable({ staffId, date, time, duration, excludeId }) {
  const staff = await Staff.findByPk(staffId);
  if (!staff || !staff.isAvailable) {
    return { ok: false, message: 'Selected staff member is unavailable.' };
  }

  const start = minutes(time);
  const end = start + duration;

  if (start < minutes(staff.available_from) || end > minutes(staff.available_to)) {
    return { ok: false, message: 'Selected time is outside staff working hours.' };
  }

  const where = {
    staffId,
    appointment_date: date,
    [Op.or]: [
      { status: 'booked' },
      { status: 'pending', createdAt: { [Op.gte]: new Date(Date.now() - 15 * 60 * 1000) } }
    ]
  };

  if (excludeId) {
    where.id = { [Op.ne]: excludeId };
  }

  const existing = await Appointment.findAll({
    where,
    include: [{ model: Service, attributes: ['duration'] }]
  });

  const overlap = existing.some((a) => {
    const aStart = minutes(a.appointment_time);
    const aEnd = aStart + Number(a.Service?.duration || 30);
    return start < aEnd && end > aStart;
  });

  return overlap
    ? { ok: false, message: 'That time overlaps another appointment. Choose another slot.' }
    : { ok: true };
}

exports.ensureSlotAvailable = ensureSlotAvailable;

exports.bookAppointment = async (req, res) => {
  try {
    const { serviceId, staffId, appointment_date, appointment_time } = req.body;

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(String(appointment_date)) ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(String(appointment_time))
    ) {
      return res.status(400).json({ message: 'Use a valid appointment date and time.' });
    }

    if (appointment_date < new Date().toISOString().slice(0, 10)) {
      return res.status(400).json({ message: 'Appointment date cannot be in the past.' });
    }

    const service = await Service.findByPk(serviceId);
    if (!service || !service.isActive) {
      return res.status(404).json({ message: 'Service not found.' });
    }

    const assignment = await service.hasStaff(Number(staffId));
    if (!assignment) {
      return res.status(400).json({ message: 'Selected staff member does not provide this service.' });
    }

    const slot = await ensureSlotAvailable({
      staffId: Number(staffId),
      date: appointment_date,
      time: appointment_time,
      duration: service.duration
    });

    if (!slot.ok) {
      return res.status(409).json({ message: slot.message });
    }

    const appointment = await Appointment.create({
      userId: req.user.id,
      serviceId: service.id,
      staffId: Number(staffId),
      serviceName: service.service_name,
      price: service.price,
      appointment_date,
      appointment_time,
      status: 'pending',
      payment_status: 'pending'
    });

    return res.status(201).json({ success: true, appointment });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Could not create appointment.' });
  }
};

exports.getAppointments = async (req, res) => {
  try {
    let where = { userId: req.user.id };

    if (req.user.role === 'admin') {
      where = {};
    } else if (req.user.role === 'staff') {
      const staff = await Staff.findOne({ where: { userId: req.user.id } });
      where = { staffId: staff?.id || -1 };
    }

    const appointments = await Appointment.findAll({
      where,
      include: [Service, Staff],
      order: [
        ['appointment_date', 'ASC'],
        ['appointment_time', 'ASC']
      ]
    });

    return res.json({ appointments });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Could not load appointments.' });
  }
};

exports.cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' });
    }

    if (req.user.role !== 'admin' && appointment.userId !== req.user.id) {
      return res.status(403).json({ message: 'You cannot cancel this appointment.' });
    }

    if (!['pending', 'booked'].includes(appointment.status)) {
      return res.status(400).json({ message: 'This appointment cannot be cancelled.' });
    }

    await appointment.update({ status: 'cancelled' });
    return res.json({ success: true, message: 'Appointment cancelled.' });
  } catch (error) {
    return res.status(500).json({ message: 'Could not cancel appointment.' });
  }
};
