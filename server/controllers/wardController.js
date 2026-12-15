const Ward = require("../models/Ward");

const createWard = async (req, res) => {
  try {
    const { name, wardType, floor, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Ward name is required.",
      });
    }

    const existingWard = await Ward.findOne({
      name: name.trim(),
      isActive: true,
    });

    if (existingWard) {
      return res.status(409).json({
        success: false,
        message: "Ward already exists.",
      });
    }

    const ward = await Ward.create({
      name: name.trim(),
      wardType,
      floor,
      description,
    });

    return res.status(201).json({
      success: true,
      message: "Ward created successfully.",
      ward,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getWards = async (req, res) => {
  try {
    const wards = await Ward.find({ isActive: true }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      total: wards.length,
      wards,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createWard,
  getWards,
};