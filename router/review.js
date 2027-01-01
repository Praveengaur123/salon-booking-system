const router = require("express").Router();
const auth = require("../middleware/authrization");
const controller = require("../controller/review");
router.post("/reviews", auth.authenticate, controller.createReview);
router.get("/reviews", controller.listReviews);
router.post(
  "/reviews/:id/response",
  auth.authenticate,
  controller.respondToReview,
);
module.exports = router;
