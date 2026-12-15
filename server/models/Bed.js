const mongoose = require("mongoose");

const bedSchema = new mongoose.Schema(
  {
    bedId: {
      type: String,
      unique: true,
      index: true,
    },
    bedNumber: {
      type: String,
      required: true,
      trim: true,
    },
    ward: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ward",
      required: true,
    },
    bedType: {
      type: String,
      enum: ["Standard", "Electric", "ICU", "Emergency"],
      default: "Standard",
    },
    status: {
      type: String,
      enum: ["Available", "Occupied", "Maintenance"],
      default: "Available",
    },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      default: null,
    },
    notes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

bedSchema.pre("validate", function () {
  if (!this.bedId) {
    this.bedId = `BED-${Date.now()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;
  }
});

bedSchema.index({ ward: 1, bedNumber: 1 }, { unique: true });

module.exports = mongoose.model("Bed", bedSchema);