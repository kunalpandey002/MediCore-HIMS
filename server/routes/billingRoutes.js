
const express = require("express");
const router = express.Router();

const {
  createBill,
  getBills,
  getBillById,
  updateBill
} = require("../controllers/billingController");

const { protect, authorize } = require("../middleware/authMiddleware");

router.use(protect);
router.use(authorize("Admin", "Reception"));

router.route("/")
  .get(getBills)
  .post(createBill);

router.route("/:id")
  .get(getBillById)
  .put(updateBill);

module.exports = router;
