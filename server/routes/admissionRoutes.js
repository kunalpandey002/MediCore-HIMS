
const express = require("express");
const router = express.Router();

const {
  createAdmission,
  getAdmissions,
  getAdmissionById,
} = require("../controllers/admissionController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

router.use(protect);

router.get("/", authorize("Admin", "Reception"), getAdmissions);
router.post("/", authorize("Admin", "Reception"), createAdmission);
router.get("/:id", authorize("Admin", "Reception"), getAdmissionById);

module.exports = router;
