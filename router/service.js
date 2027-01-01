const router = require("express").Router();
const c = require("../controller/service");
const auth = require("../middleware/authrization");
const admin = require("../middleware/adminAuth");
router.get("/getServices", c.getServices);
router.post("/listServices", auth.authenticate, admin.auth, c.createService);
router.put("/services/:id", auth.authenticate, admin.auth, c.updateService);
router.delete("/services/:id", auth.authenticate, admin.auth, c.deleteService);
module.exports = router;
