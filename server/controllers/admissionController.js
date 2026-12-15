
const mongoose = require("mongoose");
const Admission = require("../models/Admission");
const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");
const Ward = require("../models/Ward");
const Bed = require("../models/Bed");

const createAdmission = async (req, res) => {
  try {
    const {
      patient,
      doctor,
      admissionDate,
      admissionType,
      reason,
      ward,
      bed,
      notes,
    } = req.body;

    if (!patient || !doctor || !admissionDate || !reason) {
      return res.status(400).json({
        success: false,
        message: "Patient, doctor, admission date and reason are required.",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(patient) ||
      !mongoose.Types.ObjectId.isValid(doctor)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid patient or doctor ID.",
      });
    }

    const patientExists = await Patient.findOne({
      _id: patient,
      isActive: true,
    });

    if (!patientExists) {
      return res.status(404).json({
        success: false,
        message: "Active patient not found.",
      });
    }

    const doctorExists = await Doctor.findOne({
      _id: doctor,
      isActive: true,
    });

    if (!doctorExists) {
      return res.status(404).json({
        success: false,
        message: "Active doctor not found.",
      });
    }

    const existingAdmission = await Admission.findOne({
      patient,
      status: "Admitted",
    });

    if (existingAdmission) {
      return res.status(409).json({
        success: false,
        message: "Patient already has an active admission.",
      });
    }

    if (ward && !mongoose.Types.ObjectId.isValid(ward)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ward ID.",
      });
    }

    if (bed && !mongoose.Types.ObjectId.isValid(bed)) {
      return res.status(400).json({
        success: false,
        message: "Invalid bed ID.",
      });
    }

    if (bed && !ward) {
      return res.status(400).json({
        success: false,
        message: "Select a ward before allocating a bed.",
      });
    }

    if (ward) {
      const wardExists = await Ward.findById(ward);

      if (!wardExists) {
        return res.status(404).json({
          success: false,
          message: "Ward not found.",
        });
      }
    }

    if (bed) {
      const bedExists = await Bed.findById(bed);

      if (!bedExists) {
        return res.status(404).json({
          success: false,
          message: "Bed not found.",
        });
      }

      if (String(bedExists.ward) !== String(ward)) {
        return res.status(400).json({
          success: false,
          message: "Selected bed does not belong to this ward.",
        });
      }

      if (bedExists.status !== "Available") {
        return res.status(409).json({
          success: false,
          message: "Selected bed is not available.",
        });
      }
    }

    const admission = await Admission.create({
      patient,
      doctor,
      admissionDate,
      admissionType,
      reason,
      ward: ward || null,
      bed: bed || null,
      notes,
      createdBy: req.user.id || req.user._id || req.user.userId,
    });

    if (bed) {
      await Bed.findByIdAndUpdate(bed, {
        status: "Occupied",
        patient,
      });
    }

    const populatedAdmission = await Admission.findById(admission._id)
      .populate("patient", "firstName lastName uhid")
      .populate("doctor", "firstName lastName specialization")
      .populate("ward", "name")
      .populate("bed", "bedNumber");

    return res.status(201).json({
      success: true,
      message: "Patient admitted successfully.",
      admission: populatedAdmission,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getAdmissions = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const filter = {};

    if (req.query.status) {
      filter.status = req.query.status;
    }

    if (req.query.search) {
      const search = req.query.search.trim();
      const patients = await Patient.find({
        $or: [
          { firstName: { $regex: search, $options: "i" } },
          { lastName: { $regex: search, $options: "i" } },
          { uhid: { $regex: search, $options: "i" } },
        ],
      }).select("_id");

      filter.$or = [
        { admissionId: { $regex: search, $options: "i" } },
        { patient: { $in: patients.map((item) => item._id) } },
      ];
    }

    const [admissions, total] = await Promise.all([
      Admission.find(filter)
        .populate("patient", "firstName lastName uhid")
        .populate("doctor", "firstName lastName specialization")
        .populate("ward", "name")
        .populate("bed", "bedNumber")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Admission.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      admissions,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getAdmissionById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid admission ID.",
      });
    }

    const admission = await Admission.findById(req.params.id)
      .populate("patient")
      .populate("doctor")
      .populate("ward")
      .populate("bed");

    if (!admission) {
      return res.status(404).json({
        success: false,
        message: "Admission not found.",
      });
    }

    return res.status(200).json({
      success: true,
      admission,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createAdmission,
  getAdmissions,
  getAdmissionById,
};
