
const express = require("express");
const router = express.Router();

const {
  createPayment,
  getPayments
} = require("../controllers/paymentController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

router.use(protect);
router.use(authorize("Admin", "Reception"));

router.route("/")
  .get(getPayments)
  .post(createPayment);

module.exports = router;
