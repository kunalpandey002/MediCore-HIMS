
const express = require("express");
const router = express.Router();

const {
  createAppointment,
  getAppointments,
  getAppointmentById,
  updateAppointment,
  updateAppointmentStatus
} = require("../controllers/appointmentController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

router.use(protect);

// View appointments
router.get("/", authorize("Admin", "Reception"), getAppointments);

// Create appointment
router.post("/", authorize("Admin", "Reception"), createAppointment);

// View single appointment
router.get("/:id", authorize("Admin", "Reception"), getAppointmentById);

// Update appointment details
router.put("/:id", authorize("Admin", "Reception"), updateAppointment);

// Update appointment status
router.patch("/:id/status", authorize("Admin", "Reception"), updateAppointmentStatus);

module.exports = router;
