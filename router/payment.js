const router = require("express").Router();
const c = require("../controller/payment");
const auth = require("../middleware/authrization");
router.post("/createOrder", auth.authenticate, c.createOrder);
router.post("/saveBooking", auth.authenticate, c.saveBooking);
module.exports = router;
