const express = require('express');
const router = express.Router();
const paymentController = require('../controller/payment');

router.post('/create-order', paymentController.createOrder);

module.exports = router;