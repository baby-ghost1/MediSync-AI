import {
  AppointmentRepository,
  DoctorRepository,
  PatientRepository,
  NotificationRepository,
} from "../repositories/index.js";

import {
  ApiError,
} from "../utils/index.js";

class AppointmentService {
  /* ==========================================
      Access scope
  ========================================== */

  /**
   * Build a Mongo filter that limits an appointment query to the
   * records the authenticated account is allowed to see.
   * Admins see everything; patients and doctors only see their own.
   */
  async getAccessFilter(user) {
    if (!user) {
      throw new ApiError(401, "Authentication required.");
    }

    if (user.role === "admin") {
      return {};
    }

    if (user.role === "patient") {
      const patient = await PatientRepository.findByUserId(user._id);

      if (!patient) {
        throw new ApiError(404, "Patient profile not found.");
      }

      return { patient: patient._id };
    }

    if (user.role === "doctor") {
      const doctor = await DoctorRepository.findByUserId(user._id);

      if (!doctor) {
        throw new ApiError(404, "Doctor profile not found.");
      }

      return { doctor: doctor._id };
    }

    throw new ApiError(403, "Unsupported account role.");
  }

  /* ==========================================
      Dashboard
  ========================================== */

  async getDashboard() {
    return AppointmentRepository.getDashboard();
  }

  /* ==========================================
      Appointment
  ========================================== */

  async createAppointment(
    payload
  ) {
    const {
      patient,
      doctor,
      appointmentDate,
      appointmentTime,
    } = payload;

    const patientExists =
      await PatientRepository.findById(
        patient
      );

    if (!patientExists) {
      throw new ApiError(
        404,
        "Patient not found."
      );
    }

    const doctorExists =
      await DoctorRepository.findById(
        doctor
      );

    if (!doctorExists) {
      throw new ApiError(
        404,
        "Doctor not found."
      );
    }

    const booked =
      await AppointmentRepository.checkSlotAvailability(
        doctor,
        appointmentDate,
        appointmentTime
      );

    if (booked) {
      throw new ApiError(
        409,
        "Time slot already booked."
      );
    }

    const appointment =
      await AppointmentRepository.create(
        payload
      );

    await NotificationRepository.create({
      recipient:
        doctorExists.user,

      title:
        "New Appointment",

      message:
        "A new appointment has been booked.",

      type:
        "appointment",
    });

    return appointment;
  }

  async getAppointment(id, user) {
    const scope = await this.getAccessFilter(user);

    const appointment =
      await AppointmentRepository.getAppointment(
        id,
        scope
      );

    if (!appointment) {
      throw new ApiError(
        404,
        "Appointment not found."
      );
    }

    return appointment;
  }

  async getAppointments(
    query,
    user
  ) {
    const {
      page = 1,
      limit = 10,
      status,
    } = query;

    const filter = await this.getAccessFilter(user);

    if (status === "upcoming") {
      filter.status = { $in: ["pending", "confirmed"] };
      filter.appointmentDate = { $gte: new Date() };
    } else if (status) {
      filter.status = status;
    }

    return AppointmentRepository.getAppointments(
      filter,
      {
        page,
        limit,
      }
    );
  }

  async updateAppointment(
    id,
    payload,
    user
  ) {
    await this.getAppointment(id, user);

    const appointment =
      await AppointmentRepository.update(
        id,
        payload
      );

    if (!appointment) {
      throw new ApiError(
        404,
        "Appointment not found."
      );
    }

    return appointment;
  }

  async deleteAppointment(
    id
  ) {
    const appointment =
      await AppointmentRepository.delete(
        id
      );

    if (!appointment) {
      throw new ApiError(
        404,
        "Appointment not found."
      );
    }

    return {
      success: true,
      message:
        "Appointment deleted successfully.",
    };
  }

  /* ==========================================
      Patient
  ========================================== */

  async getPatientAppointments(
    patientId,
    page,
    limit,
    user
  ) {
    if (!user) {
      throw new ApiError(401, "Authentication required.");
    }

    if (user.role === "patient") {
      const patient = await PatientRepository.findByUserId(user._id);

      if (!patient || String(patient._id) !== String(patientId)) {
        throw new ApiError(
          403,
          "You can only view your own appointments."
        );
      }
    } else if (user.role !== "doctor" && user.role !== "admin") {
      throw new ApiError(403, "Not authorized.");
    }

    return AppointmentRepository.getPatientAppointments(
      patientId,
      {
        page,
        limit,
      }
    );
  }

  async getDoctorAppointments(
    doctorId,
    page,
    limit,
    user
  ) {
    if (!user) {
      throw new ApiError(401, "Authentication required.");
    }

    if (user.role === "doctor") {
      const doctor = await DoctorRepository.findByUserId(user._id);

      if (!doctor || String(doctor._id) !== String(doctorId)) {
        throw new ApiError(
          403,
          "You can only view your own appointments."
        );
      }
    } else if (user.role !== "admin") {
      throw new ApiError(403, "Not authorized.");
    }

    return AppointmentRepository.getDoctorAppointments(
      doctorId,
      {
        page,
        limit,
      }
    );
  }
    /* ==========================================
      Status
  ========================================== */

  async confirmAppointment(id, user) {
    await this.getAppointment(id, user);

    const appointment =
      await AppointmentRepository.updateStatus(
        id,
        "confirmed"
      );

    if (!appointment) {
      throw new ApiError(
        404,
        "Appointment not found."
      );
    }

    await NotificationRepository.create({
      recipient:
        appointment.patient,

      title:
        "Appointment Confirmed",

      message:
        "Your appointment has been confirmed.",

      type: "appointment",
    });

    return appointment;
  }

  async completeAppointment(id, user) {
    await this.getAppointment(id, user);

    const appointment =
      await AppointmentRepository.updateStatus(
        id,
        "completed"
      );

    if (!appointment) {
      throw new ApiError(
        404,
        "Appointment not found."
      );
    }

    return appointment;
  }

  async cancelAppointment(id, user) {
    await this.getAppointment(id, user);

    const appointment =
      await AppointmentRepository.updateStatus(
        id,
        "cancelled"
      );

    if (!appointment) {
      throw new ApiError(
        404,
        "Appointment not found."
      );
    }

    return appointment;
  }

  async rescheduleAppointment(
    id,
    appointmentDate,
    appointmentTime,
    user
  ) {
    const appointment =
      await this.getAppointment(id, user);

    const slot =
      await AppointmentRepository.checkSlotAvailability(
        appointment.doctor._id,
        appointmentDate,
        appointmentTime,
        id
      );

    if (slot) {
      throw new ApiError(
        409,
        "Selected slot is unavailable."
      );
    }

    return AppointmentRepository.reschedule(
      id,
      appointmentDate,
      appointmentTime
    );
  }

  async addNotes(
    id,
    notes,
    user
  ) {
    await this.getAppointment(id, user);

    const appointment =
      await AppointmentRepository.addNotes(
        id,
        notes
      );

    if (!appointment) {
      throw new ApiError(
        404,
        "Appointment not found."
      );
    }

    return appointment;
  }

  /* ==========================================
      Calendar
  ========================================== */

  async getTodayAppointments(user) {
    const filter = await this.getAccessFilter(user);

    return AppointmentRepository.getTodayAppointments(filter);
  }

  async getUpcomingAppointments(user) {
    const filter = await this.getAccessFilter(user);

    return AppointmentRepository.getUpcomingAppointments(filter);
  }

  async getAppointmentsByDate(
    date
  ) {
    return AppointmentRepository.getAppointmentsByDate(
      date
    );
  }

  /* ==========================================
      Statistics
  ========================================== */

  async getStatistics() {
    return AppointmentRepository.getStatistics();
  }
}

export default new AppointmentService();
