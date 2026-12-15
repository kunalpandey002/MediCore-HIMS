
const mongoose = require("mongoose");
const Appointment = require("../models/Appointment");
const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");

const createAppointment = async (req, res) => {
  try {
    const {
      patient,
      doctor,
      appointmentDate,
      appointmentTime,
      appointmentType,
      reason,
      notes
    } = req.body;

    if (!patient || !doctor || !appointmentDate || !appointmentTime || !reason) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required appointment details."
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(patient) ||
      !mongoose.Types.ObjectId.isValid(doctor)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid patient or doctor ID."
      });
    }

    const [patientExists, doctorExists] = await Promise.all([
      Patient.findOne({ _id: patient, isActive: true }),
      Doctor.findOne({ _id: doctor, isActive: true })
    ]);

    if (!patientExists) {
      return res.status(404).json({
        success: false,
        message: "Active patient not found."
      });
    }

    if (!doctorExists) {
      return res.status(404).json({
        success: false,
        message: "Active doctor not found."
      });
    }

    const date = new Date(appointmentDate);

    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment date."
      });
    }

    const requestedTime = appointmentTime.trim();

    const duplicate = await Appointment.findOne({
      doctor,
      appointmentDate: {
        $gte: new Date(date.setHours(0, 0, 0, 0)),
        $lt: new Date(date.setHours(23, 59, 59, 999))
      },
      appointmentTime: requestedTime,
      status: { $nin: ["Cancelled"] }
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: "This doctor already has an appointment at this time."
      });
    }

    const appointment = await Appointment.create({
      patient,
      doctor,
      appointmentDate: new Date(appointmentDate),
      appointmentTime: requestedTime,
      appointmentType,
      reason,
      notes,
      createdBy: req.user._id
    });

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate("patient", "firstName lastName uhid")
      .populate("doctor", "firstName lastName doctorId specialization");

    return res.status(201).json({
      success: true,
      message: "Appointment created successfully.",
      appointment: populatedAppointment
    });
  } catch (error) {
    console.error("Create appointment error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create appointment.",
      error: error.message
    });
  }
};

const getAppointments = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
    const search = (req.query.search || "").trim();
    const status = req.query.status;

    const filter = {};

    if (status && ["Scheduled", "Confirmed", "Completed", "Cancelled"].includes(status)) {
      filter.status = status;
    }

    let appointments = Appointment.find(filter)
      .populate("patient", "firstName lastName uhid phone")
      .populate("doctor", "firstName lastName doctorId specialization")
      .sort({ appointmentDate: -1, appointmentTime: 1 });

    if (search) {
      const matchingPatients = await Patient.find({
        $or: [
          { firstName: { $regex: search, $options: "i" } },
          { lastName: { $regex: search, $options: "i" } },
          { uhid: { $regex: search, $options: "i" } }
        ]
      }).select("_id");

      const matchingDoctors = await Doctor.find({
        $or: [
          { firstName: { $regex: search, $options: "i" } },
          { lastName: { $regex: search, $options: "i" } },
          { doctorId: { $regex: search, $options: "i" } }
        ]
      }).select("_id");

      filter.$or = [
        { patient: { $in: matchingPatients.map(item => item._id) } },
        { doctor: { $in: matchingDoctors.map(item => item._id) } },
        { appointmentId: { $regex: search, $options: "i" } }
      ];

      appointments = Appointment.find(filter)
        .populate("patient", "firstName lastName uhid phone")
        .populate("doctor", "firstName lastName doctorId specialization")
        .sort({ appointmentDate: -1, appointmentTime: 1 });
    }

    const total = await Appointment.countDocuments(filter);

    const results = await appointments
      .skip((page - 1) * limit)
      .limit(limit);

    return res.status(200).json({
      success: true,
      appointments: results,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error("Get appointments error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch appointments."
    });
  }
};

const getAppointmentById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID."
      });
    }

    const appointment = await Appointment.findById(req.params.id)
      .populate("patient")
      .populate("doctor");

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found."
      });
    }

    return res.status(200).json({
      success: true,
      appointment
    });
  } catch (error) {
    console.error("Get appointment error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch appointment."
    });
  }
};

const updateAppointment = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID."
      });
    }

    const allowedFields = [
      "appointmentDate",
      "appointmentTime",
      "appointmentType",
      "reason",
      "notes"
    ];

    const updates = {};

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const current = await Appointment.findById(req.params.id);

    if (!current) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found."
      });
    }

    const date = new Date(updates.appointmentDate || current.appointmentDate);
    const time = (updates.appointmentTime || current.appointmentTime).trim();

    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment date."
      });
    }

    const start = new Date(date);
    start.setHours(0, 0, 0, 0);

    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    const duplicate = await Appointment.findOne({
      _id: { $ne: current._id },
      doctor: current.doctor,
      appointmentDate: { $gte: start, $lt: end },
      appointmentTime: time,
      status: { $nin: ["Cancelled"] }
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: "This doctor already has an appointment at this time."
      });
    }

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    )
      .populate("patient", "firstName lastName uhid")
      .populate("doctor", "firstName lastName doctorId specialization");

    return res.status(200).json({
      success: true,
      message: "Appointment updated successfully.",
      appointment
    });
  } catch (error) {
    console.error("Update appointment error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update appointment."
    });
  }
};

const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID."
      });
    }

    if (!["Scheduled", "Confirmed", "Completed", "Cancelled"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment status."
      });
    }

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Appointment status updated.",
      appointment
    });
  } catch (error) {
    console.error("Appointment status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update appointment status."
    });
  }
};

module.exports = {
  createAppointment,
  getAppointments,
  getAppointmentById,
  updateAppointment,
  updateAppointmentStatus
};
