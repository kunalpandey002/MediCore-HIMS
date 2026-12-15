
const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema(
  {
    doctorId: {
      type: String,
      unique: true,
      index: true
    },
    firstName: {
      type: String,
      required: true,
      trim: true
    },
    lastName: {
      type: String,
      required: true,
      trim: true
    },
    specialization: {
      type: String,
      required: true,
      trim: true
    },
    qualification: {
      type: String,
      required: true,
      trim: true
    },
    experience: {
      type: Number,
      min: 0,
      default: 0
    },
    phone: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      trim: true,
      lowercase: true
    },
    consultationFee: {
      type: Number,
      min: 0,
      default: 0
    },
    availability: {
      type: [String],
      default: []
    },
    department: {
      type: String,
      trim: true
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

doctorSchema.pre("validate", function () {
  if (!this.doctorId) {
    this.doctorId = `DOC-${Date.now()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;
  }
});

module.exports = mongoose.model("Doctor", doctorSchema);
