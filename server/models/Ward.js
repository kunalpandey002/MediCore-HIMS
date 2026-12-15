const mongoose = require("mongoose");

const wardSchema = new mongoose.Schema(
  {
    wardId: {
      type: String,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    wardType: {
      type: String,
      enum: ["General", "Private", "ICU", "Emergency", "Maternity"],
      default: "General",
    },
    floor: {
      type: String,
      default: "Ground Floor",
    },
    description: {
      type: String,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

wardSchema.pre("validate", function () {
  if (!this.wardId) {
    this.wardId = `WRD-${Date.now()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;
  }
});

module.exports = mongoose.model("Ward", wardSchema);