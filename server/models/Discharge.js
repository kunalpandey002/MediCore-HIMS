
const mongoose = require("mongoose");

const dischargeSchema = new mongoose.Schema(
  {
    dischargeId: {
      type: String,
      unique: true
    },
    admission: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admission",
      required: true,
      unique: true
    },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true
    },
    dischargeDate: {
      type: Date,
      default: Date.now,
      required: true
    },
    diagnosis: {
      type: String,
      required: true,
      trim: true
    },
    treatmentSummary: {
      type: String,
      required: true,
      trim: true
    },
    medications: {
      type: String,
      trim: true,
      default: ""
    },
    conditionAtDischarge: {
      type: String,
      trim: true,
      default: ""
    },
    followUpInstructions: {
      type: String,
      trim: true,
      default: ""
    },
    notes: {
      type: String,
      trim: true,
      default: ""
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

dischargeSchema.pre("validate", function () {
  if (!this.dischargeId) {
    this.dischargeId = `DIS-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
  }
});

module.exports = mongoose.model("Discharge", dischargeSchema);
