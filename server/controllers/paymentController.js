
const mongoose = require("mongoose");
const Payment = require("../models/Payment");
const Bill = require("../models/Bill");

const createPayment = async (req, res) => {
  try {
    const { bill: billId, amount, paymentMethod, transactionId, paymentDate, notes } = req.body;

    if (!mongoose.Types.ObjectId.isValid(billId)) {
      return res.status(400).json({ success: false, message: "Invalid bill ID." });
    }

    const paymentAmount = Number(amount);

    if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
      return res.status(400).json({ success: false, message: "Enter a valid payment amount." });
    }

    const allowedMethods = ["Cash", "Card", "UPI", "Bank Transfer", "Other"];

    if (!allowedMethods.includes(paymentMethod)) {
      return res.status(400).json({ success: false, message: "Invalid payment method." });
    }

    const bill = await Bill.findById(billId);

    if (!bill) {
      return res.status(404).json({ success: false, message: "Bill not found." });
    }

    if (paymentAmount > Number(bill.outstandingAmount)) {
      return res.status(400).json({
        success: false,
        message: `Payment exceeds outstanding amount of ₹${bill.outstandingAmount}.`
      });
    }

    const userId = req.user?.id || req.user?._id;

    if (!userId) {
      return res.status(401).json({ success: false, message: "User authentication required." });
    }

    const updatedBill = await Bill.findOneAndUpdate(
      {
        _id: billId,
        outstandingAmount: { $gte: paymentAmount }
      },
      {
        $inc: {
          paidAmount: paymentAmount,
          outstandingAmount: -paymentAmount
        }
      },
      { new: true, runValidators: true }
    );

    if (!updatedBill) {
      return res.status(409).json({
        success: false,
        message: "Bill balance changed. Refresh and try again."
      });
    }

    updatedBill.status =
      updatedBill.outstandingAmount <= 0
        ? "Paid"
        : updatedBill.paidAmount > 0
          ? "Partially Paid"
          : "Unpaid";

    await updatedBill.save();

    const payment = await Payment.create({
      bill: billId,
      patient: bill.patient,
      amount: paymentAmount,
      paymentMethod,
      transactionId,
      paymentDate,
      notes,
      receivedBy: userId
    });

    const populatedPayment = await Payment.findById(payment._id)
      .populate("bill", "billId totalAmount")
      .populate("patient", "firstName lastName uhid")
      .populate("receivedBy", "name email");

    return res.status(201).json({
      success: true,
      message: "Payment recorded successfully.",
      payment: populatedPayment,
      bill: updatedBill
    });
  } catch (error) {
    console.error("Create payment error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to record payment.",
      error: error.message
    });
  }
};

const getPayments = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;

    const payments = await Payment.find()
      .populate("bill", "billId totalAmount")
      .populate("patient", "firstName lastName uhid")
      .populate("receivedBy", "name email")
      .sort({ paymentDate: -1 })
      .limit(Math.min(Number(limit) || 10, 100))
      .skip((Math.max(Number(page) || 1, 1) - 1) * Math.min(Number(limit) || 10, 100));

    const filteredPayments = search
      ? payments.filter((payment) => {
          const text = [
            payment.paymentId,
            payment.bill?.billId,
            payment.patient?.firstName,
            payment.patient?.lastName,
            payment.transactionId
          ].join(" ").toLowerCase();

          return text.includes(search.toLowerCase());
        })
      : payments;

    return res.status(200).json({
      success: true,
      count: filteredPayments.length,
      payments: filteredPayments
    });
  } catch (error) {
    console.error("Get payments error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch payments."
    });
  }
};

module.exports = { createPayment, getPayments };
