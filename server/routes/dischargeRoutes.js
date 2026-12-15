
const express = require("express");
const router = express.Router();

const {
  createDischarge,
  getDischarges,
  getDischargeById
} = require("../controllers/dischargeController");

const { protect, authorize } = require("../middleware/authMiddleware");

router.use(protect);
router.use(authorize("Admin", "Reception"));

router.route("/")
  .get(getDischarges)
  .post(createDischarge);

router.route("/:id")
  .get(getDischargeById);

module.exports = router;
