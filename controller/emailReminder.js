const cron = require('node-cron');
const nodemailer = require('nodemailer');
const Appointment = require('../models/appointment');
const User = require('../models/newUser');
const Service = require('../models/service');
const Staff = require('../models/staff');

function startReminderJob() {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log('Email reminders disabled: configure EMAIL_USER and EMAIL_PASS.');
    return;
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });

  cron.schedule('0 * * * *', async () => {
    const now = new Date();
    const from = new Date(now.getTime() + 23 * 60 * 60 * 1000);
    const to = new Date(now.getTime() + 25 * 60 * 60 * 1000);

    try {
      const candidates = await Appointment.findAll({
        where: {
          status: 'booked',
          payment_status: 'paid',
          reminderSentAt: null
        },
        include: [
          { model: User, attributes: ['userEmail', 'userName'] },
          Service,
          Staff
        ]
      });

      for (const appointment of candidates) {
        const dateTime = new Date(
          `${appointment.appointment_date}T${appointment.appointment_time}`
        );

        if (dateTime < from || dateTime > to || !appointment.user?.userEmail) {
          continue;
        }

        await transporter.sendMail({
          from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
          to: appointment.user.userEmail,
          subject: 'Your salon appointment reminder',
          text: `Hello ${appointment.user.userName}, this is a reminder for ${appointment.serviceName} on ${appointment.appointment_date} at ${appointment.appointment_time}.`
        });

        await appointment.update({ reminderSentAt: new Date() });
      }
    } catch (error) {
      console.error('Appointment reminder job failed:', error);
    }
  });

  console.log('Appointment reminder job scheduled.');
}

module.exports = { startReminderJob };
