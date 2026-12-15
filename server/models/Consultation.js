
const mongoose = require("mongoose");

const consultationSchema = new mongoose.Schema(
  {
    consultationId: {
      type: String,
      unique: true,
    },
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      required: true,
      unique: true,
    },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },
    symptoms: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    diagnosis: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    examinationNotes: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: "",
    },
    treatmentPlan: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: "",
    },
    followUpDate: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ["Completed"],
      default: "Completed",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

consultationSchema.pre("validate", function () {
  if (!this.consultationId) {
    this.consultationId = `CON-${Date.now()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;
  }
});

module.exports = mongoose.model("Consultation", consultationSchema);
