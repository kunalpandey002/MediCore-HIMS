const mongoose = require("mongoose");
const Bed = require("../models/Bed");
const Ward = require("../models/Ward");

const createBed = async (req, res) => {
  try {
    const { bedNumber, ward, bedType, status, notes } = req.body;

    if (!bedNumber || !ward) {
      return res.status(400).json({
        success: false,
        message: "Bed number and ward are required.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(ward)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ward ID.",
      });
    }

    const wardExists = await Ward.findOne({
      _id: ward,
      isActive: true,
    });

    if (!wardExists) {
      return res.status(404).json({
        success: false,
        message: "Active ward not found.",
      });
    }

    const existingBed = await Bed.findOne({
      ward,
      bedNumber: bedNumber.trim(),
    });

    if (existingBed) {
      return res.status(409).json({
        success: false,
        message: "This bed number already exists in the selected ward.",
      });
    }

    if (status && !["Available", "Maintenance"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "New beds can only be Available or under Maintenance.",
      });
    }

    const bed = await Bed.create({
      bedNumber: bedNumber.trim(),
      ward,
      bedType,
      status: status || "Available",
      notes,
    });

    const populatedBed = await Bed.findById(bed._id).populate(
      "ward",
      "name wardType floor"
    );

    return res.status(201).json({
      success: true,
      message: "Bed created successfully.",
      bed: populatedBed,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getBeds = async (req, res) => {
  try {
    const filter = {};

    if (req.query.ward) {
      if (!mongoose.Types.ObjectId.isValid(req.query.ward)) {
        return res.status(400).json({
          success: false,
          message: "Invalid ward ID.",
        });
      }

      filter.ward = req.query.ward;
    }

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const beds = await Bed.find(filter)
      .populate("ward", "name wardType floor")
      .populate("patient", "firstName lastName uhid")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: beds.length,
      beds,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createBed,
  getBeds,
};