
const mongoose = require("mongoose");
const Discharge = require("../models/Discharge");
const Admission = require("../models/Admission");
const Bed = require("../models/Bed");

const createDischarge = async (req, res) => {
  let discharge = null;
  let admissionUpdated = false;
  let bedUpdated = false;
  let admission = null;

  try {
    const {
      admission: admissionId,
      dischargeDate,
      diagnosis,
      treatmentSummary,
      medications,
      conditionAtDischarge,
      followUpInstructions,
      notes
    } = req.body;

    if (!mongoose.isValidObjectId(admissionId)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid admission."
      });
    }

    if (!diagnosis?.trim() || !treatmentSummary?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Diagnosis and treatment summary are required."
      });
    }

    admission = await Admission.findById(admissionId);

    if (!admission) {
      return res.status(404).json({
        success: false,
        message: "Admission record not found."
      });
    }

    if (admission.status !== "Admitted") {
      return res.status(400).json({
        success: false,
        message: "Only currently admitted patients can be discharged."
      });
    }

    if (!admission.bed) {
      return res.status(400).json({
        success: false,
        message: "No bed is linked to this admission."
      });
    }

    const existingDischarge = await Discharge.findOne({
      admission: admission._id
    });

    if (existingDischarge) {
      return res.status(409).json({
        success: false,
        message: "A discharge record already exists for this admission."
      });
    }

    const userId = req.user?.id || req.user?._id || req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authenticated user not found."
      });
    }

    discharge = await Discharge.create({
      admission: admission._id,
      patient: admission.patient,
      doctor: admission.doctor,
      dischargeDate: dischargeDate || new Date(),
      diagnosis: diagnosis.trim(),
      treatmentSummary: treatmentSummary.trim(),
      medications: medications || "",
      conditionAtDischarge: conditionAtDischarge || "",
      followUpInstructions: followUpInstructions || "",
      notes: notes || "",
      createdBy: userId
    });

    const updatedAdmission = await Admission.findOneAndUpdate(
      { _id: admission._id, status: "Admitted" },
      { $set: { status: "Discharged" } },
      { new: true }
    );

    if (!updatedAdmission) {
      await Discharge.findByIdAndDelete(discharge._id);
      return res.status(409).json({
        success: false,
        message: "Admission status changed. Please refresh and try again."
      });
    }

    admissionUpdated = true;

    const updatedBed = await Bed.findOneAndUpdate(
      {
        _id: admission.bed,
        status: "Occupied",
        patient: admission.patient
      },
      {
        $set: {
          status: "Available",
          patient: null
        }
      },
      { new: true }
    );

    if (!updatedBed) {
      await Admission.findByIdAndUpdate(admission._id, {
        $set: { status: "Admitted" }
      });
      admissionUpdated = false;

      await Discharge.findByIdAndDelete(discharge._id);
      return res.status(409).json({
        success: false,
        message: "Bed status could not be updated. Please refresh and try again."
      });
    }

    bedUpdated = true;

    const result = await Discharge.findById(discharge._id)
      .populate("patient", "firstName lastName uhid")
      .populate("doctor", "firstName lastName specialization")
      .populate("admission", "admissionId admissionDate status bed")
      .populate("createdBy", "name email");

    return res.status(201).json({
      success: true,
      message: "Patient discharged successfully and bed released.",
      discharge: result
    });
  } catch (error) {
    if (discharge?._id) {
      await Discharge.findByIdAndDelete(discharge._id).catch(() => {});
    }

    if (bedUpdated && admission?.bed) {
      await Bed.findByIdAndUpdate(admission.bed, {
        $set: {
          status: "Occupied",
          patient: admission.patient
        }
      }).catch(() => {});
    }

    if (admissionUpdated && admission?._id) {
      await Admission.findByIdAndUpdate(admission._id, {
        $set: { status: "Admitted" }
      }).catch(() => {});
    }

    console.error("Create discharge error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create discharge record.",
      error: process.env.NODE_ENV === "development" ? error.message : undefined
    });
  }
};

const getDischarges = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);
    const search = (req.query.search || "").trim();

    const discharges = await Discharge.find()
      .populate("patient", "firstName lastName uhid")
      .populate("doctor", "firstName lastName specialization")
      .populate("admission", "admissionId admissionDate status")
      .sort({ dischargeDate: -1 })
      .limit(limit)
      .skip((page - 1) * limit);

    const filtered = search
      ? discharges.filter((item) => {
          const patientName = `${item.patient?.firstName || ""} ${item.patient?.lastName || ""}`;
          return [
            item.dischargeId,
            item.diagnosis,
            item.admission?.admissionId,
            patientName,
            item.patient?.uhid
          ].some((value) =>
            String(value || "").toLowerCase().includes(search.toLowerCase())
          );
        })
      : discharges;

    return res.status(200).json({
      success: true,
      count: filtered.length,
      total: await Discharge.countDocuments(),
      page,
      pages: Math.ceil((await Discharge.countDocuments()) / limit),
      discharges: filtered
    });
  } catch (error) {
    console.error("Get discharges error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch discharge records."
    });
  }
};

const getDischargeById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid discharge ID."
      });
    }

    const discharge = await Discharge.findById(req.params.id)
      .populate("patient")
      .populate("doctor")
      .populate("admission")
      .populate("createdBy", "name email");

    if (!discharge) {
      return res.status(404).json({
        success: false,
        message: "Discharge record not found."
      });
    }

    return res.status(200).json({
      success: true,
      discharge
    });
  } catch (error) {
    console.error("Get discharge details error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch discharge details."
    });
  }
};

module.exports = {
  createDischarge,
  getDischarges,
  getDischargeById
};
