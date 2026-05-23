const { Sequelize,DataTypes } = require('sequelize');
const database = require('../util/database');

const Review = database.define('Review', {
  rating: {
    type: DataTypes.INTEGER
  },
  comment: {
    type: DataTypes.TEXT
  },
  response: {
    type: DataTypes.TEXT
  }
});

module.exports = Review;