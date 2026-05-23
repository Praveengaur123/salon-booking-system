const Appointment = require('../models/appointment');
exports.bookAppointment = async (req, res) => {
  try {
    const {
      serviceId,
      staffId,
      appointment_date,
      appointment_time
    } = req.body;

    const existingAppointment = await Appointment.findOne({
      where: {
        staffId,
        appointment_date,
        appointment_time,
        status: 'booked'
      }
    });

    if (existingAppointment) {
      return res.status(400).json({
        message: 'Slot already booked'
      });
    }

    const appointment = await Appointment.create({
      UserId: req.user.id,
      ServiceId: serviceId,
      StaffId: staffId,
      appointment_date,
      appointment_time
    });

    res.status(201).json({
      message: 'Appointment booked',
      appointment
    });
  } catch (err) {
    res.status(500).json(err);
  }
};

exports.getAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.findAll({
      include: [Service, Staff]
    });

    res.status(200).json(appointments);
  } catch (err) {
    res.status(500).json(err);
  }
};

exports.cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id);

    appointment.status = 'cancelled';

    await appointment.save();

    res.status(200).json({ message: 'Appointment cancelled' });
  } catch (err) {
    res.status(500).json(err);
  }
};