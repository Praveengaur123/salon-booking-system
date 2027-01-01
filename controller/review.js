const Review = require('../models/review');
const Appointment = require('../models/appointment');
const Staff = require('../models/staff');
const User = require('../models/newUser');
const Service = require('../models/service');

exports.createReview = async (req, res) => {
  try {
    const { appointmentId, rating, comment } = req.body;
    const score = Number(rating);

    if (!appointmentId || !Number.isInteger(score) || score < 1 || score > 5) {
      return res.status(400).json({ message: 'Appointment and rating from 1 to 5 are required.' });
    }

    const appointment = await Appointment.findOne({
      where: {
        id: appointmentId,
        userId: req.user.id,
        status: 'completed',
        payment_status: 'paid'
      }
    });

    if (!appointment) {
      return res.status(404).json({
        message: 'A completed, paid appointment belonging to you is required.'
      });
    }

    const exists = await Review.findOne({ where: { appointmentId } });
    if (exists) {
      return res.status(409).json({ message: 'A review already exists for this appointment.' });
    }

    const review = await Review.create({
      userId: req.user.id,
      appointmentId,
      serviceId: appointment.serviceId,
      staffId: appointment.staffId,
      rating: score,
      comment: comment || null
    });

    return res.status(201).json({ success: true, review });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Could not submit review.' });
  }
};

exports.respondToReview = async (req, res) => {
  try {
    if (!['admin', 'staff'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Staff or admin access required.' });
    }

    const review = await Review.findByPk(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found.' });
    }

    if (req.user.role === 'staff') {
      const staff = await Staff.findOne({ where: { userId: req.user.id } });
      if (!staff || staff.id !== review.staffId) {
        return res.status(403).json({ message: 'You cannot respond to this review.' });
      }
    }

    if (!req.body.response || !String(req.body.response).trim()) {
      return res.status(400).json({ message: 'Response is required.' });
    }

    await review.update({ response: String(req.body.response).trim() });
    return res.json({ success: true, review });
  } catch (error) {
    return res.status(500).json({ message: 'Could not respond to review.' });
  }
};

exports.listReviews = async (req, res) => {
  try {
    const reviews = await Review.findAll({
      include: [
        { model: User, attributes: ['id', 'userName'] },
        Appointment,
        Service,
        Staff
      ],
      order: [['createdAt', 'DESC']]
    });

    return res.json({ reviews });
  } catch (error) {
    return res.status(500).json({ message: 'Could not load reviews.' });
  }
};
