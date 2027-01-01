const router = require("express").Router();
const auth = require("../middleware/authrization");
router.post("/userLogin", require("../controller/userLogin").userLogin);
router.post(
  "/logOut",
  auth.authenticate,
  require("../controller/logOut").logout,
);
router.get(
  "/logOut",
  auth.authenticate,
  require("../controller/logOut").logout,
);
module.exports = router;
