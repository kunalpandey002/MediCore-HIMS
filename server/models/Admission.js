
const mongoose = require("mongoose");

const admissionSchema = new mongoose.Schema(
  {
    admissionId: {
      type: String,
      unique: true,
      index: true,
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
    admissionDate: {
      type: Date,
      required: true,
    },
    admissionType: {
      type: String,
      enum: ["Emergency", "Planned", "Transfer"],
      default: "Planned",
    },
    reason: {
      type: String,
      required: true,
      trim: true,
    },
    ward: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ward",
      default: null,
    },
    bed: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bed",
      default: null,
    },
    status: {
      type: String,
      enum: ["Admitted", "Discharged", "Cancelled"],
      default: "Admitted",
    },
    notes: {
      type: String,
      default: "",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

admissionSchema.pre("validate", function () {
  if (!this.admissionId) {
    this.admissionId = `ADM-${Date.now()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;
  }
});

module.exports = mongoose.model("Admission", admissionSchema);
