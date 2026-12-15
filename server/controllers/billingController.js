
const Bill = require("../models/Bill");
const Patient = require("../models/Patient");
const Admission = require("../models/Admission");

const getUserId = (req) =>
  req.user?.id || req.user?._id || req.user?.userId;

const createBill = async (req, res) => {
  try {
    const {
      patient,
      admission,
      items,
      discount = 0,
      tax = 0,
      paidAmount = 0,
      notes = ""
    } = req.body;

    if (!patient || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Patient and at least one bill item are required."
      });
    }

    const numericValues = [discount, tax, paidAmount];

    if (
      numericValues.some((value) => !Number.isFinite(Number(value)) || Number(value) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Discount, tax and paid amount must be valid non-negative numbers."
      });
    }

    const patientExists = await Patient.findById(patient);

    if (!patientExists || !patientExists.isActive) {
      return res.status(404).json({
        success: false,
        message: "Active patient not found."
      });
    }

    if (admission) {
      const admissionExists = await Admission.findById(admission);

      if (
        !admissionExists ||
        String(admissionExists.patient) !== String(patient)
      ) {
        return res.status(400).json({
          success: false,
          message: "Admission does not belong to the selected patient."
        });
      }
    }

    const cleanItems = items.map((item) => ({
      description: String(item.description || "").trim(),
      category: item.category || "Other",
      quantity: Number(item.quantity),
      unitPrice: Number(item.unitPrice),
      amount: Number(item.quantity) * Number(item.unitPrice)
    }));

    const invalidItem = cleanItems.some(
      (item) =>
        !item.description ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        !Number.isFinite(item.unitPrice) ||
        item.unitPrice < 0
    );

    if (invalidItem) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid bill item details."
      });
    }

    const subtotal = cleanItems.reduce(
      (sum, item) => sum + item.amount,
      0
    );

    if (Number(discount) > subtotal) {
      return res.status(400).json({
        success: false,
        message: "Discount cannot exceed subtotal."
      });
    }

    const totalAmount = subtotal - Number(discount) + Number(tax);

    if (Number(paidAmount) > totalAmount) {
      return res.status(400).json({
        success: false,
        message: "Paid amount cannot exceed total amount."
      });
    }

    const bill = await Bill.create({
      patient,
      admission: admission || null,
      items: cleanItems,
      subtotal,
      discount: Number(discount),
      tax: Number(tax),
      totalAmount,
      paidAmount: Number(paidAmount),
      outstandingAmount: totalAmount - Number(paidAmount),
      notes,
      createdBy: getUserId(req)
    });

    const populatedBill = await Bill.findById(bill._id)
      .populate("patient", "firstName lastName uhid phone")
      .populate("admission", "admissionId status");

    return res.status(201).json({
      success: true,
      message: "Bill created successfully.",
      bill: populatedBill
    });
  } catch (error) {
    console.error("Create bill error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create bill.",
      error: error.message
    });
  }
};

const getBills = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
    const search = String(req.query.search || "").trim();
    const status = req.query.status;

    const filter = {};

    if (["Unpaid", "Partially Paid", "Paid"].includes(status)) {
      filter.status = status;
    }

    if (search) {
      const patients = await Patient.find({
        $or: [
          { firstName: { $regex: search, $options: "i" } },
          { lastName: { $regex: search, $options: "i" } },
          { uhid: { $regex: search, $options: "i" } }
        ]
      }).select("_id");

      filter.$or = [
        { billId: { $regex: search, $options: "i" } },
        { patient: { $in: patients.map((item) => item._id) } }
      ];
    }

    const [bills, total] = await Promise.all([
      Bill.find(filter)
        .populate("patient", "firstName lastName uhid")
        .populate("admission", "admissionId")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Bill.countDocuments(filter)
    ]);

    return res.json({
      success: true,
      bills,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error("Get bills error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch bills."
    });
  }
};

const getBillById = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id)
      .populate("patient", "firstName lastName uhid phone email")
      .populate("admission", "admissionId admissionDate status ward bed")
      .populate("createdBy", "name email");

    if (!bill) {
      return res.status(404).json({
        success: false,
        message: "Bill not found."
      });
    }

    return res.json({
      success: true,
      bill
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch bill."
    });
  }
};

const updateBill = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id);

    if (!bill) {
      return res.status(404).json({
        success: false,
        message: "Bill not found."
      });
    }

    if (bill.paidAmount > 0) {
      return res.status(400).json({
        success: false,
        message: "A bill with recorded payments cannot be edited."
      });
    }

    const { items, discount, tax, notes } = req.body;

    if (items !== undefined) {
      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
          success: false,
          message: "At least one bill item is required."
        });
      }

      bill.items = items.map((item) => ({
        description: String(item.description || "").trim(),
        category: item.category || "Other",
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
        amount: Number(item.quantity) * Number(item.unitPrice)
      }));
    }

    if (discount !== undefined) {
      bill.discount = Number(discount);
    }

    if (tax !== undefined) {
      bill.tax = Number(tax);
    }

    if (notes !== undefined) {
      bill.notes = notes;
    }

    if (
      !Number.isFinite(bill.discount) ||
      bill.discount < 0 ||
      !Number.isFinite(bill.tax) ||
      bill.tax < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid discount or tax."
      });
    }

    const invalidItem = bill.items.some(
      (item) =>
        !item.description ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        !Number.isFinite(item.unitPrice) ||
        item.unitPrice < 0
    );

    if (invalidItem) {
      return res.status(400).json({
        success: false,
        message: "Invalid bill items."
      });
    }

    const subtotal = bill.items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0
    );

    if (bill.discount > subtotal) {
      return res.status(400).json({
        success: false,
        message: "Discount cannot exceed subtotal."
      });
    }

    bill.subtotal = subtotal;
    bill.totalAmount = subtotal - bill.discount + bill.tax;
    bill.outstandingAmount = bill.totalAmount - bill.paidAmount;

    await bill.save();

    return res.json({
      success: true,
      message: "Bill updated successfully.",
      bill
    });
  } catch (error) {
    console.error("Update bill error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update bill."
    });
  }
};

module.exports = {
  createBill,
  getBills,
  getBillById,
  updateBill
};
