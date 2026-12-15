
const crypto = require("crypto");
const Patient = require("../models/Patient");

const generateUHID = () => {
  const year = new Date().getFullYear();
  const random = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `MCH-${year}-${random}`;
};

const createPatient = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      dateOfBirth,
      gender,
      bloodGroup,
      phone,
      email,
      address,
      emergencyContact,
      medicalHistory,
      allergies
    } = req.body;

    if (!firstName || !dateOfBirth || !gender || !phone) {
      return res.status(400).json({
        success: false,
        message: "First name, date of birth, gender and phone are required."
      });
    }

    const dob = new Date(dateOfBirth);

    if (Number.isNaN(dob.getTime()) || dob > new Date()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid date of birth."
      });
    }

    const patient = await Patient.create({
      uhid: generateUHID(),
      firstName,
      lastName,
      dateOfBirth: dob,
      gender,
      bloodGroup,
      phone,
      email,
      address,
      emergencyContact,
      medicalHistory,
      allergies,
      createdBy: req.user.id
    });

    return res.status(201).json({
      success: true,
      message: "Patient registered successfully.",
      patient
    });
  } catch (error) {
    console.error("Create Patient Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to register patient."
    });
  }
};

const getPatients = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);
    const search = String(req.query.search || "").trim();

    const filter = { isActive: true };

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");

      filter.$or = [
        { uhid: regex },
        { firstName: regex },
        { lastName: regex },
        { phone: regex },
        { email: regex }
      ];
    }

    const [patients, total] = await Promise.all([
      Patient.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("createdBy", "name email"),
      Patient.countDocuments(filter)
    ]);

    return res.json({
      success: true,
      patients,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error("Get Patients Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch patients."
    });
  }
};

const getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findOne({
      _id: req.params.id,
      isActive: true
    }).populate("createdBy", "name email");

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found."
      });
    }

    return res.json({
      success: true,
      patient
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid patient ID."
    });
  }
};

const updatePatient = async (req, res) => {
  try {
    const allowedFields = [
      "firstName",
      "lastName",
      "dateOfBirth",
      "gender",
      "bloodGroup",
      "phone",
      "email",
      "address",
      "emergencyContact",
      "medicalHistory",
      "allergies"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.dateOfBirth) {
      const dob = new Date(updates.dateOfBirth);

      if (Number.isNaN(dob.getTime()) || dob > new Date()) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid date of birth."
        });
      }

      updates.dateOfBirth = dob;
    }

    const patient = await Patient.findOneAndUpdate(
      { _id: req.params.id, isActive: true },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found."
      });
    }

    return res.json({
      success: true,
      message: "Patient updated successfully.",
      patient
    });
  } catch (error) {
    console.error("Update Patient Error:", error.message);

    return res.status(400).json({
      success: false,
      message: "Unable to update patient."
    });
  }
};

const deactivatePatient = async (req, res) => {
  try {
    const patient = await Patient.findOneAndUpdate(
      { _id: req.params.id, isActive: true },
      { $set: { isActive: false } },
      { new: true }
    );

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found."
      });
    }

    return res.json({
      success: true,
      message: "Patient record archived successfully."
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid patient ID."
    });
  }
};

module.exports = {
  createPatient,
  getPatients,
  getPatientById,
  updatePatient,
  deactivatePatient
};
