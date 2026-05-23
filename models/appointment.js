const { Sequelize,DataTypes } = require('sequelize');
const database = require('../util/database');
const User = require('./newUser');
const Service = require('./service');
const Staff = require('./staff');

const Appointment = database.define('Appointment', {
  appointment_date: {
    type: DataTypes.DATEONLY
  },
  appointment_time: {
    type: DataTypes.TIME
  },
  status: {
    type: DataTypes.ENUM('booked', 'completed', 'cancelled'),
    defaultValue: 'booked'
  },
  payment_status: {
    type: DataTypes.ENUM('pending', 'paid'),
    defaultValue: 'pending'
  }
});

User.hasMany(Appointment);
Appointment.belongsTo(User);

Service.hasMany(Appointment);
Appointment.belongsTo(Service);

Staff.hasMany(Appointment);
Appointment.belongsTo(Staff);

module.exports = Appointment;
