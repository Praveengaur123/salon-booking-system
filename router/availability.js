const router = require("express").Router();
router.get(
  "/availability",
  require("../controller/availability").getAvailability,
);
module.exports = router;
