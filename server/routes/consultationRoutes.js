
const express = require("express");
const router = express.Router();

const {
  createConsultation,
  getConsultations,
  getConsultationById,
} = require("../controllers/consultationController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

router.use(protect);

router.get(
  "/",
  authorize("Admin", "Reception"),
  getConsultations
);

router.post(
  "/",
  authorize("Admin", "Reception"),
  createConsultation
);

router.get(
  "/:id",
  authorize("Admin", "Reception"),
  getConsultationById
);

module.exports = router;
