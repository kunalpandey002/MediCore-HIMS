
const mongoose = require("mongoose");
const Consultation = require("../models/Consultation");
const Appointment = require("../models/Appointment");

const createConsultation = async (req, res) => {
  try {
    const {
      appointment,
      symptoms,
      diagnosis,
      examinationNotes,
      treatmentPlan,
      followUpDate,
    } = req.body;

    if (!appointment || !symptoms?.trim() || !diagnosis?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Appointment, symptoms and diagnosis are required.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(appointment)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID.",
      });
    }

    const appointmentRecord = await Appointment.findById(appointment);

    if (!appointmentRecord) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    if (appointmentRecord.status === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cannot create consultation for a cancelled appointment.",
      });
    }

    const existing = await Consultation.findOne({ appointment });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Consultation already exists for this appointment.",
      });
    }

    const consultation = await Consultation.create({
      appointment,
      patient: appointmentRecord.patient,
      doctor: appointmentRecord.doctor,
      symptoms: symptoms.trim(),
      diagnosis: diagnosis.trim(),
      examinationNotes: examinationNotes?.trim() || "",
      treatmentPlan: treatmentPlan?.trim() || "",
      followUpDate: followUpDate || null,
      createdBy: req.user.id || req.user._id || req.user.userId,
    });

    appointmentRecord.status = "Completed";
    await appointmentRecord.save();

    const populated = await Consultation.findById(consultation._id)
      .populate("patient", "firstName lastName uhid")
      .populate("doctor", "firstName lastName specialization")
      .populate("appointment", "appointmentId appointmentDate appointmentTime");

    return res.status(201).json({
      success: true,
      message: "Consultation created successfully.",
      consultation: populated,
    });
  } catch (error) {
    console.error("Create consultation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create consultation.",
    });
  }
};

const getConsultations = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const filter = {};

    if (req.query.search) {
      const search = req.query.search.trim();
      const regex = new RegExp(
        search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      const matchingPatients = await mongoose.model("Patient").find({
        $or: [
          { firstName: regex },
          { lastName: regex },
          { uhid: regex },
        ],
      }).select("_id");

      const matchingDoctors = await mongoose.model("Doctor").find({
        $or: [
          { firstName: regex },
          { lastName: regex },
          { doctorId: regex },
        ],
      }).select("_id");

      filter.$or = [
        { consultationId: regex },
        { patient: { $in: matchingPatients.map((p) => p._id) } },
        { doctor: { $in: matchingDoctors.map((d) => d._id) } },
      ];
    }

    const [consultations, total] = await Promise.all([
      Consultation.find(filter)
        .populate("patient", "firstName lastName uhid")
        .populate("doctor", "firstName lastName specialization")
        .populate("appointment", "appointmentId appointmentDate appointmentTime")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Consultation.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      consultations,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get consultations error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch consultations.",
    });
  }
};

const getConsultationById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid consultation ID.",
      });
    }

    const consultation = await Consultation.findById(req.params.id)
      .populate("patient", "firstName lastName uhid phone")
      .populate("doctor", "firstName lastName specialization qualification")
      .populate("appointment", "appointmentId appointmentDate appointmentTime appointmentType");

    if (!consultation) {
      return res.status(404).json({
        success: false,
        message: "Consultation not found.",
      });
    }

    return res.json({
      success: true,
      consultation,
    });
  } catch (error) {
    console.error("Get consultation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch consultation.",
    });
  }
};

module.exports = {
  createConsultation,
  getConsultations,
  getConsultationById,
};
