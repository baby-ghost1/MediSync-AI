import User from "../../src/models/User.js";
import Doctor from "../../src/models/Doctor.js";
import Patient from "../../src/models/Patient.js";
import Appointment from "../../src/models/Appointment.js";
import Report from "../../src/models/Report.js";
import Prescription from "../../src/models/Prescription.js";
import Notification from "../../src/models/Notification.js";
import Conversation from "../../src/models/Conversation.js";
import AuditLog from "../../src/models/AuditLog.js";
import jwt from "jsonwebtoken";

export const testFactory = {
  async createUser(overrides = {}) {
    const userData = {
      firstName: "Test",
      lastName: "User",
      email: `test${Date.now()}${Math.random()}@example.com`,
      password: "Test@123456",
      role: "patient",
      isVerified: true,
      ...overrides,
    };
    return User.create(userData);
  },

  async createDoctor(userOverrides = {}, doctorOverrides = {}) {
    const user = await this.createUser({
      role: "doctor",
      email: `doctor${Date.now()}${Math.random()}@example.com`,
      ...userOverrides,
    });

    const doctor = await Doctor.create({
      user: user._id,
      specialization: "General Medicine",
      qualification: "MBBS, MD",
      experience: 10,
      consultationFee: 500,
      hospital: "Test Hospital",
      about: "Test doctor",
      available: true,
      isApproved: true,
      approvedAt: new Date(),
      slotDuration: 30,
      bufferBetweenSlots: 15,
      ...doctorOverrides,
    });

    return { user, doctor };
  },

  async createPatient(userOverrides = {}, patientOverrides = {}) {
    const user = await this.createUser({
      role: "patient",
      email: `patient${Date.now()}${Math.random()}@example.com`,
      ...userOverrides,
    });

    const patient = await Patient.create({
      user: user._id,
      dob: new Date("1990-01-01"),
      gender: "male",
      bloodGroup: "O+",
      height: 175,
      weight: 70,
      emergencyContact: {
        name: "Emergency Contact",
        phone: "9876543210",
        relation: "Spouse",
      },
      address: {
        street: "123 Test Street",
        city: "Test City",
        state: "Test State",
        country: "India",
        pincode: "123456",
      },
      ...patientOverrides,
    });

    return { user, patient };
  },

  async createAdmin(overrides = {}) {
    return this.createUser({
      role: "admin",
      email: `admin${Date.now()}${Math.random()}@example.com`,
      isVerified: true,
      ...overrides,
    });
  },

  async createAppointment(overrides = {}) {
    const { user: patientUser, patient } = await this.createPatient();
    const { user: doctorUser, doctor } = await this.createDoctor();

    const appointment = await Appointment.create({
      patient: patient._id,
      doctor: doctor._id,
      appointmentDate: new Date(Date.now() + 86400000), // tomorrow
      appointmentTime: "10:00",
      status: "pending",
      reason: "Regular checkup",
      ...overrides,
    });

    return { appointment, patient, doctor, patientUser, doctorUser };
  },

  async createReport(overrides = {}) {
    const { user: patientUser, patient } = await this.createPatient();
    const { user: doctorUser, doctor } = await this.createDoctor();

    const report = await Report.create({
      patient: patient._id,
      doctor: doctor._id,
      title: "Blood Test Report",
      category: "blood-test",
      diagnosis: "Normal",
      observations: "All values within normal range",
      recommendations: "Continue current lifestyle",
      attachments: [
        {
          url: "https://test.cloudinary.com/report.pdf",
          publicId: "test/report",
          fileName: "report.pdf",
        },
      ],
      ...overrides,
    });

    return { report, patient, doctor, patientUser, doctorUser };
  },

  async createPrescription(overrides = {}) {
    const { user: patientUser, patient } = await this.createPatient();
    const { user: doctorUser, doctor } = await this.createDoctor();
    const { appointment } = await this.createAppointment({ patient: patient._id, doctor: doctor._id });

    const prescription = await Prescription.create({
      patient: patient._id,
      doctor: doctor._id,
      appointment: appointment._id,
      medicines: [
        {
          medicine: "Paracetamol",
          dosage: "500mg",
          frequency: "Twice daily",
          duration: "5 days",
          instructions: "After meals",
        },
      ],
      diagnosis: "Mild fever",
      advice: "Take rest and stay hydrated",
      ...overrides,
    });

    return { prescription, patient, doctor, appointment, patientUser, doctorUser };
  },

  async createNotification(overrides = {}) {
    const { user } = await this.createUser();
    return Notification.create({
      user: user._id,
      title: "Test Notification",
      message: "This is a test notification",
      type: "info",
      read: false,
      ...overrides,
    });
  },

  async createConversation(overrides = {}) {
    const { user } = await this.createUser();
    return Conversation.create({
      user: user._id,
      title: "Test Conversation",
      messages: [],
      ...overrides,
    });
  },

  async createAuditLog(overrides = {}) {
    const { user } = await this.createUser();
    return AuditLog.create({
      user: user._id,
      action: "TEST_ACTION",
      resource: "test",
      resourceId: "test-id",
      details: { test: true },
      ip: "127.0.0.1",
      userAgent: "jest",
      ...overrides,
    });
  },

  generateToken(userId, role = "patient", secret = process.env.JWT_SECRET, expiresIn = "1d") {
    return jwt.sign({ id: userId, role }, secret, { expiresIn });
  },
};

export default testFactory;