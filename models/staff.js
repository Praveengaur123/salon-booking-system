const { Sequelize,DataTypes } = require('sequelize');
const database = require('../util/database');
const User = require('./newUser');

const Staff = database.define('Staff', {
  specialization: {
    type: DataTypes.STRING
  },
  available_from: {
    type: DataTypes.TIME
  },
  available_to: {
    type: DataTypes.TIME
  }
});

User.hasOne(Staff);
Staff.belongsTo(User);

module.exports = Staff;