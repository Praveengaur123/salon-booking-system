const router = require("express").Router();
router.post("/newUser", require("../controller/newUser").newUser);
module.exports = router;
