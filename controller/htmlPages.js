const path = require('path');
const page = name => (req,res) => res.sendFile(path.join(__dirname, '..', 'views', name));
exports.getHomePage = page('index.html');
exports.getUserDashboardPage = page('userDashboard.html');
exports.getNewUserPage = page('newUser.html');
exports.getLoginPage = page('login.html');
exports.getProfileManagementPage = page('profile_management.html');
exports.getAdminDashboard = page('adminDashboard.html');
exports.getStaffDashboard = page('staffDashboard.html');
