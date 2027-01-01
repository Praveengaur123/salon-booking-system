const crypto = require('crypto');
const Razorpay = require('razorpay');
const Appointment = require('../models/appointment');
const Service = require('../models/service');
const Staff = require('../models/staff');
const { ensureSlotAvailable } = require('./appointment');

function getRazorpay() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error('Razorpay credentials are not configured.');
  }

  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
  });
}

exports.createOrder = async (req, res) => {
  let appointment;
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

    if (!serviceId || !staffId || !appointment_date || !appointment_time) {
      return res.status(400).json({ message: 'Service, staff, date and time are required.' });
    }

    const service = await Service.findByPk(serviceId);
    if (!service || !service.isActive) {
      return res.status(404).json({ message: 'Service not found.' });
    }

    if (!(await service.hasStaff(Number(staffId)))) {
      return res.status(400).json({ message: 'Staff member is not assigned to this service.' });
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

    appointment = await Appointment.create({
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

    const order = await getRazorpay().orders.create({
      amount: Math.round(Number(service.price) * 100),
      currency: 'INR',
      receipt: `appt_${appointment.id}`,
      notes: {
        appointmentId: String(appointment.id),
        userId: String(req.user.id)
      }
    });

    await appointment.update({ orderId: order.id });

    return res.status(201).json({
      success: true,
      order,
      appointmentId: appointment.id,
      keyId: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    if (appointment) {
      await appointment.update({ status: 'cancelled', payment_status: 'failed' }).catch(() => {});
    }
    console.error('Create Razorpay order:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Could not create payment order.'
    });
  }
};

exports.saveBooking = async (req, res) => {
  try {
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body;

    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
      return res.status(400).json({ message: 'Payment verification details are required.' });
    }

    const appointment = await Appointment.findOne({
      where: {
        orderId: razorpay_order_id,
        userId: req.user.id
      }
    });

    if (!appointment) {
      return res.status(404).json({ message: 'Pending appointment not found for this order.' });
    }

    if (appointment.payment_status === 'paid') {
      return res.json({
        success: true,
        message: 'Payment was already verified.',
        appointment
      });
    }

    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const a = Buffer.from(expected);
    const b = Buffer.from(razorpay_signature);

    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      await appointment.update({ payment_status: 'failed' });
      return res.status(400).json({
        success: false,
        message: 'Payment signature verification failed.'
      });
    }

    await appointment.update({
      paymentId: razorpay_payment_id,
      payment_status: 'paid',
      status: 'booked',
      paymentVerifiedAt: new Date()
    });

    return res.json({
      success: true,
      message: 'Payment verified and appointment confirmed.',
      appointment
    });
  } catch (error) {
    console.error('Payment verification:', error);
    return res.status(500).json({
      success: false,
      message: 'Could not verify payment.'
    });
  }
};
