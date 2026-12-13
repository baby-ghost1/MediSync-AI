import BaseRepository from "./base.repository.js";

import { Appointment } from "../models/index.js";

const PATIENT_POPULATE = {
  path: "patient",
  populate: {
    path: "user",
    select: "firstName lastName email avatar",
  },
};

const DOCTOR_POPULATE = {
  path: "doctor",
  populate: {
    path: "user",
    select: "firstName lastName email avatar",
  },
};

class AppointmentRepository extends BaseRepository {
  constructor() {
    super(Appointment);
  }

  /* ==========================================
      Dashboard
  ========================================== */

  async getDashboard() {
    const [
      total,
      pending,
      confirmed,
      completed,
      cancelled,
    ] = await Promise.all([
      this.count(),

      this.count({
        status: "pending",
      }),

      this.count({
        status: "confirmed",
      }),

      this.count({
        status: "completed",
      }),

      this.count({
        status: "cancelled",
      }),
    ]);

    return {
      total,
      pending,
      confirmed,
      completed,
      cancelled,
    };
  }

  /* ==========================================
      Appointment
  ========================================== */

  async getAppointment(id, scope = {}) {
    return this.model
      .findOne({ _id: id, ...scope })
      .populate({
        path: "patient",
        populate: {
          path: "user",
          select:
            "-password -refreshToken",
        },
      })
      .populate({
        path: "doctor",
        populate: {
          path: "user",
          select:
            "-password -refreshToken",
        },
      });
  }

  async getAppointments(
    filter = {},
    options = {}
  ) {
    return this.find(filter, {
      populate: [PATIENT_POPULATE, DOCTOR_POPULATE],
      ...options,
    });
  }

  /* ==========================================
      Patient
  ========================================== */

  async getPatientAppointments(
    patientId,
    options = {}
  ) {
    return this.find(
      {
        patient: patientId,
      },
      {
        populate: [DOCTOR_POPULATE],
        ...options,
      }
    );
  }

  /* ==========================================
      Doctor
  ========================================== */

  async getDoctorAppointments(
    doctorId,
    options = {}
  ) {
    return this.find(
      {
        doctor: doctorId,
      },
      {
        populate: [PATIENT_POPULATE],
        ...options,
      }
    );
  }

  /* ==========================================
      Calendar
  ========================================== */

  async getAppointmentsByDate(
    date
  ) {
    return this.model
      .find({
        appointmentDate: date,
      })
      .populate([PATIENT_POPULATE, DOCTOR_POPULATE]);
  }

  async checkSlotAvailability(
    doctorId,
    appointmentDate,
    appointmentTime,
    excludeId = null
  ) {
    const filter = {
      doctor: doctorId,

      appointmentDate,

      appointmentTime,

      status: {
        $in: [
          "pending",
          "confirmed",
        ],
      },
    };

    if (excludeId) {
      filter._id = { $ne: excludeId };
    }

    return this.model.findOne(filter);
  }

  /* ==========================================
      Status
  ========================================== */

  async updateStatus(
    id,
    status
  ) {
    return this.model.findByIdAndUpdate(
      id,
      {
        status,
      },
      {
        new: true,
        runValidators: true,
      }
    );
  }

  async addNotes(id, notes) {
    return this.model.findByIdAndUpdate(
      id,
      {
        notes,
      },
      {
        new: true,
        runValidators: true,
      }
    );
  }

  async reschedule(
    id,
    appointmentDate,
    appointmentTime
  ) {
    return this.model.findByIdAndUpdate(
      id,
      {
        appointmentDate,
        appointmentTime,
        status: "pending",
      },
      {
        new: true,
        runValidators: true,
      }
    );
  }

  /* ==========================================
      Filters
  ========================================== */

  async getTodayAppointments(scope = {}) {
    const today =
      new Date();

    today.setHours(
      0,
      0,
      0,
      0
    );

    const tomorrow =
      new Date(today);

    tomorrow.setDate(
      tomorrow.getDate() + 1
    );

    return this.model
      .find({
        ...scope,

        appointmentDate: {
          $gte: today,
          $lt: tomorrow,
        },
      })
      .populate([PATIENT_POPULATE, DOCTOR_POPULATE]);
  }

  async getUpcomingAppointments(scope = {}) {
    return this.model
      .find({
        ...scope,

        appointmentDate: {
          $gte: new Date(),
        },

        status: {
          $in: [
            "pending",
            "confirmed",
          ],
        },
      })
      .sort({
        appointmentDate: 1,
      })
      .populate([PATIENT_POPULATE, DOCTOR_POPULATE]);
  }

  /* ==========================================
      Statistics
  ========================================== */

  async getStatistics() {
    const result =
      await this.model.aggregate([
        {
          $group: {
            _id: "$status",

            count: {
              $sum: 1,
            },
          },
        },
      ]);

    return result;
  }
}

export default new AppointmentRepository();
