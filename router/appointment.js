const express = require('express');
const router = express.Router();
const appointmentController = require('../controller/appointment');
const auth = require('../middleware/auth');

router.post('/', auth, appointmentController.bookAppointment);
router.get('/', auth, appointmentController.getAppointments);
router.delete('/:id', auth, appointmentController.cancelAppointment);

module.exports = router;