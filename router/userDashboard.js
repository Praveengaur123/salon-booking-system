const router = require("express").Router();
const c = require("../controller/userDashboard");
const auth = require("../middleware/authrization");

router.get("/userDashboard", auth.authenticate, c.getUser);

router.get("/userDashboard/:userEmail", auth.authenticate, c.getUser); // compatibility; identity always comes from JWT

router.get("/profile_management/:id", auth.authenticate, c.profileManagement); // id ignored by controller

router.put("/profile_management", auth.authenticate, c.updateProfile);

router.get("/myAppointments", auth.authenticate, c.getMyAppointments);

router.get("/notAuthorised", c.notAuthorised);

module.exports = router;
