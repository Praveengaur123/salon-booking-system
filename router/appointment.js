const router = require("express").Router();
const c = require("../controller/appointment");
const auth = require("../middleware/authrization");
router.use(auth.authenticate);
router.post("/bookAppointment", c.bookAppointment);
router.get("/appointments", c.getAppointments);
router.delete("/appointments/:id", c.cancelAppointment);
module.exports = router;
