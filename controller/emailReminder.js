const cron = require('node-cron');
const nodemailer = require('nodemailer');
const Appointment = require('../models/appointment');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL,
    pass: process.env.EMAIL_PASSWORD
  }
});

cron.schedule('0 * * * *', async () => {
  console.log('Running reminder cron...');

  const appointments = await Appointment.findAll();

  appointments.forEach(async (appointment) => {
    await transporter.sendMail({
      from: process.env.EMAIL,
      to: 'customer@gmail.com',
      subject: 'Appointment Reminder',
      text: 'Reminder for your salon appointment.'
    });
  });
});