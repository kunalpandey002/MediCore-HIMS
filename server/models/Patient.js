
const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema(
  {
    uhid: {
      type: String,
      unique: true,
      required: true,
      index: true
    },
    firstName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60
    },
    lastName: {
      type: String,
      trim: true,
      maxlength: 60,
      default: ""
    },
    dateOfBirth: {
      type: Date,
      required: true
    },
    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      required: true
    },
    bloodGroup: {
      type: String,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unknown"],
      default: "Unknown"
    },
    phone: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: ""
    },
    address: {
      type: String,
      trim: true,
      default: ""
    },
    emergencyContact: {
      name: { type: String, trim: true, default: "" },
      relationship: { type: String, trim: true, default: "" },
      phone: { type: String, trim: true, default: "" }
    },
    medicalHistory: {
      type: String,
      default: ""
    },
    allergies: {
      type: String,
      default: ""
    },
    isActive: {
      type: Boolean,
      default: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

patientSchema.index({
  firstName: "text",
  lastName: "text",
  uhid: "text",
  phone: "text"
});

module.exports = mongoose.model("Patient", patientSchema);
