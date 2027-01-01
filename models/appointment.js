const { DataTypes } = require('sequelize');
const db = require('../util/database');

module.exports = db.define('Appointment', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  serviceName: {
    type: DataTypes.STRING(150),
    allowNull: false
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  appointment_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  appointment_time: {
    type: DataTypes.TIME,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'booked', 'completed', 'cancelled'),
    allowNull: false,
    defaultValue: 'pending'
  },
  payment_status: {
    type: DataTypes.ENUM('pending', 'paid', 'failed', 'refunded'),
    allowNull: false,
    defaultValue: 'pending'
  },
  orderId: {
    type: DataTypes.STRING(100),
    allowNull: true,
    unique: true
  },
  paymentId: {
    type: DataTypes.STRING(100),
    allowNull: true,
    unique: true
  },
  paymentVerifiedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  reminderSentAt: {
    type: DataTypes.DATE,
    allowNull: true
  }
});
