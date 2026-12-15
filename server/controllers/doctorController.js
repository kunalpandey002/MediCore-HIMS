
const Doctor = require("../models/Doctor");

const createDoctor = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      specialization,
      qualification,
      experience,
      phone,
      email,
      consultationFee,
      availability,
      department
    } = req.body;

    if (
      !firstName ||
      !lastName ||
      !specialization ||
      !qualification ||
      !phone
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields."
      });
    }

    const doctor = await Doctor.create({
      firstName,
      lastName,
      specialization,
      qualification,
      experience,
      phone,
      email,
      consultationFee,
      availability,
      department
    });

    res.status(201).json({
      success: true,
      message: "Doctor registered successfully.",
      doctor
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.code === 11000
        ? "Doctor ID already exists."
        : "Failed to register doctor."
    });
  }
};

const getDoctors = async (req, res) => {
  try {
    const {
      search = "",
      page = 1,
      limit = 10
    } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(100, Math.max(1, Number(limit) || 10));

    const filter = {
      isActive: true
    };

    if (search.trim()) {
      const regex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { firstName: regex },
        { lastName: regex },
        { doctorId: regex },
        { specialization: regex },
        { department: regex },
        { phone: regex }
      ];
    }

    const total = await Doctor.countDocuments(filter);

    const doctors = await Doctor.find(filter)
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * pageLimit)
      .limit(pageLimit);

    res.json({
      success: true,
      doctors,
      pagination: {
        page: currentPage,
        limit: pageLimit,
        total,
        totalPages: Math.ceil(total / pageLimit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch doctors."
    });
  }
};

const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({
      _id: req.params.id,
      isActive: true
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found."
      });
    }

    res.json({
      success: true,
      doctor
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid doctor ID."
    });
  }
};

const updateDoctor = async (req, res) => {
  try {
    const allowedFields = [
      "firstName",
      "lastName",
      "specialization",
      "qualification",
      "experience",
      "phone",
      "email",
      "consultationFee",
      "availability",
      "department"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const doctor = await Doctor.findOneAndUpdate(
      {
        _id: req.params.id,
        isActive: true
      },
      { $set: updates },
      {
        new: true,
        runValidators: true
      }
    );

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found."
      });
    }

    res.json({
      success: true,
      message: "Doctor updated successfully.",
      doctor
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to update doctor."
    });
  }
};

const deactivateDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findOneAndUpdate(
      {
        _id: req.params.id,
        isActive: true
      },
      { $set: { isActive: false } },
      { new: true }
    );

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found."
      });
    }

    res.json({
      success: true,
      message: "Doctor deactivated successfully."
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to deactivate doctor."
    });
  }
};

module.exports = {
  createDoctor,
  getDoctors,
  getDoctorById,
  updateDoctor,
  deactivateDoctor
};
