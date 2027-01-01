const { Op } = require('sequelize');
const Service = require('../models/service');
const Staff = require('../models/staff');
const Appointment = require('../models/appointment');

const toMinutes = (value) => {
  const [h, m] = String(value).split(':').map(Number);
  return h * 60 + m;
};

const format = (value) =>
  `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;

exports.getAvailability = async (req, res) => {
  try {
    const { serviceId, date } = req.query;

    if (!serviceId || !date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ message: 'serviceId and date (YYYY-MM-DD) are required.' });
    }

    if (date < new Date().toISOString().slice(0, 10)) {
      return res.status(400).json({ message: 'Choose a future date.' });
    }

    const service = await Service.findByPk(serviceId);
    if (!service || !service.isActive) {
      return res.status(404).json({ message: 'Service not found.' });
    }

    const staffMembers = await service.getStaff({ where: { isAvailable: true } });
    const result = [];

    for (const staff of staffMembers) {
      const bookings = await Appointment.findAll({
        where: {
          staffId: staff.id,
          appointment_date: date,
          [Op.or]: [
            { status: 'booked' },
            { status: 'pending', createdAt: { [Op.gte]: new Date(Date.now() - 15 * 60 * 1000) } }
          ]
        },
        include: [{ model: Service, attributes: ['duration'] }]
      });

      const occupied = bookings.map((a) => ({
        start: toMinutes(a.appointment_time),
        end: toMinutes(a.appointment_time) + Number(a.Service?.duration || 30)
      }));

      const start = toMinutes(staff.available_from);
      const end = toMinutes(staff.available_to);
      const slots = [];

      for (let t = start; t + Number(service.duration) <= end; t += 15) {
        const conflict = occupied.some(
          (x) => t < x.end && t + Number(service.duration) > x.start
        );
        if (!conflict) {
          slots.push(format(t));
        }
      }

      result.push({
        staffId: staff.id,
        staffName: staff.staffName,
        slots
      });
    }

    return res.json({
      service: {
        id: service.id,
        name: service.service_name,
        duration: service.duration
      },
      date,
      availability: result
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Could not calculate availability.' });
  }
};
