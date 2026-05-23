const express = require('express');
const router = express.Router();
const serviceController = require('../controller/service');

router.post('/', serviceController.createService);
router.get('/', serviceController.getServices);

module.exports = router;