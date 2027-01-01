const User = require('./newUser');
const Staff = require('./staff');
const Service = require('./service');
const Appointment = require('./appointment');
const Review = require('./review');

// User <-> Staff (1:1)
User.hasOne(Staff, {
  foreignKey: { name: 'userId', allowNull: false, unique: true },
  onDelete: 'CASCADE'
});
Staff.belongsTo(User, { foreignKey: 'userId' });

// Staff <-> Service (M:N)
Staff.belongsToMany(Service, {
  through: 'StaffServices',
  foreignKey: 'staffId',
  otherKey: 'serviceId'
});
Service.belongsToMany(Staff, {
  through: 'StaffServices',
  foreignKey: 'serviceId',
  otherKey: 'staffId'
});

// User <-> Appointment (1:N)
User.hasMany(Appointment, { foreignKey: 'userId' });
Appointment.belongsTo(User, { foreignKey: 'userId' });

// Service <-> Appointment (1:N)
Service.hasMany(Appointment, { foreignKey: 'serviceId' });
Appointment.belongsTo(Service, { foreignKey: 'serviceId' });

// Staff <-> Appointment (1:N)
Staff.hasMany(Appointment, { foreignKey: 'staffId' });
Appointment.belongsTo(Staff, { foreignKey: 'staffId' });

// User <-> Review (1:N)
User.hasMany(Review, { foreignKey: 'userId' });
Review.belongsTo(User, { foreignKey: 'userId' });

// Appointment <-> Review (1:1)
Appointment.hasOne(Review, {
  foreignKey: { name: 'appointmentId', allowNull: false, unique: true }
});
Review.belongsTo(Appointment, { foreignKey: 'appointmentId' });

// Service <-> Review (1:N)
Service.hasMany(Review, { foreignKey: 'serviceId' });
Review.belongsTo(Service, { foreignKey: 'serviceId' });

// Staff <-> Review (1:N)
Staff.hasMany(Review, { foreignKey: 'staffId' });
Review.belongsTo(Staff, { foreignKey: 'staffId' });

module.exports = {
  User,
  Staff,
  Service,
  Appointment,
  Review
};
