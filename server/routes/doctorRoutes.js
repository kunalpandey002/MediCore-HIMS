
const express = require("express");
const router = express.Router();
const {
  createDoctor,
  getDoctors,
  getDoctorById,
  updateDoctor,
  deactivateDoctor
} = require("../controllers/doctorController");

// const { protect, authorize } = require("../middleware/authMiddleware");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");


router.use(protect);

router.get("/", authorize("Admin", "Reception"), getDoctors);
router.post("/", authorize("Admin"), createDoctor);
router.get("/:id", authorize("Admin", "Reception"), getDoctorById);
router.put("/:id", authorize("Admin"), updateDoctor);
router.delete("/:id", authorize("Admin"), deactivateDoctor);

module.exports = router;
