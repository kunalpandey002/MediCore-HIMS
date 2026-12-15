
const mongoose = require("mongoose");

const billItemSchema = new mongoose.Schema(
  {
    description: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      enum: [
        "Consultation",
        "Bed Charges",
        "Medicine",
        "Laboratory",
        "Procedure",
        "Other"
      ],
      default: "Other"
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    }
  },
  { _id: false }
);

const billSchema = new mongoose.Schema(
  {
    billId: {
      type: String,
      unique: true
    },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true
    },
    admission: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admission",
      default: null
    },
    items: {
      type: [billItemSchema],
      validate: {
        validator: (items) => items.length > 0,
        message: "At least one bill item is required."
      }
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0
    },
    discount: {
      type: Number,
      default: 0,
      min: 0
    },
    tax: {
      type: Number,
      default: 0,
      min: 0
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },
    paidAmount: {
      type: Number,
      default: 0,
      min: 0
    },
    outstandingAmount: {
      type: Number,
      required: true,
      min: 0
    },
    status: {
      type: String,
      enum: ["Unpaid", "Partially Paid", "Paid"],
      default: "Unpaid"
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

billSchema.pre("validate", function () {
  if (!this.billId) {
    this.billId = `BILL-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
  }

  this.subtotal = this.items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  );

  this.items.forEach((item) => {
    item.amount = item.quantity * item.unitPrice;
  });

  this.totalAmount = Math.max(
    0,
    this.subtotal - this.discount + this.tax
  );

  this.outstandingAmount = Math.max(
    0,
    this.totalAmount - this.paidAmount
  );

  if (this.paidAmount >= this.totalAmount) {
    this.status = "Paid";
  } else if (this.paidAmount > 0) {
    this.status = "Partially Paid";
  } else {
    this.status = "Unpaid";
  }
});

module.exports = mongoose.model("Bill", billSchema);
