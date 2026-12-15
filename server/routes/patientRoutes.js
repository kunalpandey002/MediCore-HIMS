
const express = require("express");
const router = express.Router();

const {
  createPatient,
  getPatients,
  getPatientById,
  updatePatient,
  deactivatePatient
} = require("../controllers/patientController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

router.use(protect);

router.route("/")
  .post(authorize("Admin", "Reception"), createPatient)
  .get(authorize("Admin", "Reception"), getPatients);

router.route("/:id")
  .get(authorize("Admin", "Reception"), getPatientById)
  .put(authorize("Admin", "Reception"), updatePatient)
  .delete(authorize("Admin"), deactivatePatient);

module.exports = router;
