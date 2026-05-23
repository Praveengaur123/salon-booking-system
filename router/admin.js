const express = require('express');
const router = express.Router();

const adminController = require('../controllers/adminController');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');

router.get('/dashboard', auth, adminAuth, adminController.getDashboardStats);

router.get('/users', auth, adminAuth, adminController.getAllUsers);

router.delete('/users/:id', auth, adminAuth, adminController.deleteUser);

router.get('/appointments', auth, adminAuth, adminController.getAllAppointments);

module.exports = router;