const { DataTypes } = require('sequelize');
const db = require('../util/database');

module.exports = db.define('Staff', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  staffName: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  specialization: {
    type: DataTypes.STRING(150),
    allowNull: true
  },
  available_from: {
    type: DataTypes.TIME,
    allowNull: false,
    defaultValue: '09:00:00'
  },
  available_to: {
    type: DataTypes.TIME,
    allowNull: false,
    defaultValue: '18:00:00'
  },
  isAvailable: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  }
});
