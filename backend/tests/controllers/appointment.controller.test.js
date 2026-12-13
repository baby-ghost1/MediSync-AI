import { describe, it, expect, beforeEach } from "@jest/globals";
import request from "supertest";
import mongoose from "mongoose";
import app from "../../src/app.js";
import User from "../../src/models/User.js";
import Doctor from "../../src/models/Doctor.js";
import Patient from "../../src/models/Patient.js";
import Appointment from "../../src/models/Appointment.js";
import testFactory from "../utils/testFactory.js";

describe("Appointment Controller Integration Tests", () => {
  let patientToken, patientUser, patientProfile;
  let doctorToken, doctorUser, doctorProfile;
  let adminToken;

  beforeEach(async () => {
    await User.deleteMany({});
    await Doctor.deleteMany({});
    await Patient.deleteMany({});
    await Appointment.deleteMany({});

    const patientData = await testFactory.createPatient();
    patientUser = patientData.user;
    patientProfile = patientData.patient;
    patientToken = testFactory.generateToken(patientUser._id, "patient");

    const doctorData = await testFactory.createDoctor();
    doctorUser = doctorData.user;
    doctorProfile = doctorData.doctor;
    doctorToken = testFactory.generateToken(doctorUser._id, "doctor");

    const adminUser = await testFactory.createAdmin();
    adminToken = testFactory.generateToken(adminUser._id, "admin");
  });

  describe("POST /api/appointments", () => {
    const validPayload = () => ({
      doctorId: doctorProfile._id.toString(),
      date: new Date(Date.now() + 86400000).toISOString().split("T")[0],
      time: "10:00",
      reason: "Regular health checkup consultation",
      notes: "No specific concerns",
    });

    it("should create appointment successfully as patient", async () => {
      const response = await request(app)
        .post("/api/appointments")
        .set("Authorization", `Bearer ${patientToken}`)
        .send(validPayload())
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty("_id");
      expect(response.body.data.doctor.toString()).toBe(doctorProfile._id.toString());
      expect(response.body.data.patient.toString()).toBe(patientProfile._id.toString());
      expect(response.body.data.status).toBe("pending");
    });

    it("should create a notification for the doctor", async () => {
      await request(app)
        .post("/api/appointments")
        .set("Authorization", `Bearer ${patientToken}`)
        .send(validPayload())
        .expect(201);

      const Notification = (await import("../../src/models/Notification.js")).default;
      const notification = await Notification.findOne({ recipient: doctorUser._id });
      expect(notification).not.toBeNull();
      expect(notification.title).toBe("New Appointment");
    });

    it("should reject when patient profile is missing", async () => {
      const user = await testFactory.createUser({ role: "patient" });
      const token = testFactory.generateToken(user._id, "patient");

      const response = await request(app)
        .post("/api/appointments")
        .set("Authorization", `Bearer ${token}`)
        .send(validPayload())
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain("Patient profile not found");
    });

    it("should reject invalid doctorId", async () => {
      const response = await request(app)
        .post("/api/appointments")
        .set("Authorization", `Bearer ${patientToken}`)
        .send({ ...validPayload(), doctorId: "invalid-id" })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it("should reject short reason", async () => {
      const response = await request(app)
        .post("/api/appointments")
        .set("Authorization", `Bearer ${patientToken}`)
        .send({ ...validPayload(), reason: "Short" })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it("should reject without auth", async () => {
      await request(app)
        .post("/api/appointments")
        .send(validPayload())
        .expect(401);
    });

    it("should reject doctor role (patient/admin only)", async () => {
      const response = await request(app)
        .post("/api/appointments")
        .set("Authorization", `Bearer ${doctorToken}`)
        .send(validPayload())
        .expect(403);

      expect(response.body.success).toBe(false);
    });

    it("should reject duplicate slot for same doctor/date/time", async () => {
      await request(app)
        .post("/api/appointments")
        .set("Authorization", `Bearer ${patientToken}`)
        .send(validPayload())
        .expect(201);

      const response = await request(app)
        .post("/api/appointments")
        .set("Authorization", `Bearer ${patientToken}`)
        .send(validPayload())
        .expect(409);

      expect(response.body.message).toContain("already booked");
    });
  });

  describe("GET /api/appointments", () => {
    beforeEach(async () => {
      await Appointment.create([
        {
          patient: patientProfile._id,
          doctor: doctorProfile._id,
          appointmentDate: new Date(Date.now() + 86400000),
          appointmentTime: "10:00",
          status: "pending",
          reason: "Checkup 1",
        },
        {
          patient: patientProfile._id,
          doctor: doctorProfile._id,
          appointmentDate: new Date(Date.now() + 172800000),
          appointmentTime: "14:00",
          status: "confirmed",
          reason: "Checkup 2",
        },
        {
          patient: patientProfile._id,
          doctor: doctorProfile._id,
          appointmentDate: new Date(Date.now() - 86400000),
          appointmentTime: "10:00",
          status: "completed",
          reason: "Checkup 3",
        },
      ]);
    });

    it("should return paginated appointments", async () => {
      const response = await request(app)
        .get("/api/appointments")
        .set("Authorization", `Bearer ${patientToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBe(3);
      expect(response.body.pagination.total).toBe(3);
    });

    it("should filter by status", async () => {
      const response = await request(app)
        .get("/api/appointments?status=pending")
        .set("Authorization", `Bearer ${patientToken}`)
        .expect(200);

      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].status).toBe("pending");
    });

    it("should filter upcoming (pending/confirmed in future)", async () => {
      const response = await request(app)
        .get("/api/appointments?status=upcoming")
        .set("Authorization", `Bearer ${patientToken}`)
        .expect(200);

      expect(response.body.data.length).toBe(2);
    });

    it("should paginate results", async () => {
      const response = await request(app)
        .get("/api/appointments?page=1&limit=2")
        .set("Authorization", `Bearer ${patientToken}`)
        .expect(200);

      expect(response.body.data.length).toBe(2);
      expect(response.body.pagination.pages).toBe(2);
    });

    it("should reject without auth", async () => {
      await request(app).get("/api/appointments").expect(401);
    });
  });

  describe("GET /api/appointments/:id", () => {
    let appointmentId;

    beforeEach(async () => {
      const appointment = await Appointment.create({
        patient: patientProfile._id,
        doctor: doctorProfile._id,
        appointmentDate: new Date(Date.now() + 86400000),
        appointmentTime: "10:00",
        status: "pending",
        reason: "Regular checkup",
      });
      appointmentId = appointment._id.toString();
    });

    it("should return appointment with populated patient/doctor", async () => {
      const response = await request(app)
        .get(`/api/appointments/${appointmentId}`)
        .set("Authorization", `Bearer ${patientToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data._id).toBe(appointmentId);
      expect(response.body.data.patient).toHaveProperty("user");
      expect(response.body.data.doctor).toHaveProperty("user");
    });

    it("should return 404 for non-existent appointment", async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();

      const response = await request(app)
        .get(`/api/appointments/${fakeId}`)
        .set("Authorization", `Bearer ${patientToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it("should return 400 for invalid id", async () => {
      const response = await request(app)
        .get("/api/appointments/not-an-objectid")
        .set("Authorization", `Bearer ${patientToken}`)
        .expect(400);

      expect(response.body.code).toBe("INVALID_ID");
    });
  });

  describe("PATCH /api/appointments/:id", () => {
    let appointmentId;

    beforeEach(async () => {
      const appointment = await Appointment.create({
        patient: patientProfile._id,
        doctor: doctorProfile._id,
        appointmentDate: new Date(Date.now() + 86400000),
        appointmentTime: "10:00",
        status: "pending",
        reason: "Regular checkup",
      });
      appointmentId = appointment._id.toString();
    });

    it("should update reason and notes", async () => {
      const response = await request(app)
        .patch(`/api/appointments/${appointmentId}`)
        .set("Authorization", `Bearer ${patientToken}`)
        .send({ reason: "Updated reason for visit", notes: "New notes" })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.reason).toBe("Updated reason for visit");
      expect(response.body.data.notes).toBe("New notes");
    });

    it("should validate status enum", async () => {
      const response = await request(app)
        .patch(`/api/appointments/${appointmentId}`)
        .set("Authorization", `Bearer ${doctorToken}`)
        .send({ status: "invalid-status" })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it("should require at least one field", async () => {
      const response = await request(app)
        .patch(`/api/appointments/${appointmentId}`)
        .set("Authorization", `Bearer ${patientToken}`)
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe("PATCH /api/appointments/:id/confirm", () => {
    let appointmentId;

    beforeEach(async () => {
      const appointment = await Appointment.create({
        patient: patientProfile._id,
        doctor: doctorProfile._id,
        appointmentDate: new Date(Date.now() + 86400000),
        appointmentTime: "10:00",
        status: "pending",
        reason: "Regular checkup",
      });
      appointmentId = appointment._id.toString();
    });

    it("should allow doctor to confirm and notify patient", async () => {
      const response = await request(app)
        .patch(`/api/appointments/${appointmentId}/confirm`)
        .set("Authorization", `Bearer ${doctorToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe("confirmed");

      const Notification = (await import("../../src/models/Notification.js")).default;
      const notification = await Notification.findOne({ recipient: patientProfile._id });
      expect(notification).not.toBeNull();
      expect(notification.title).toBe("Appointment Confirmed");
    });

    it("should reject patient confirming appointment", async () => {
      await request(app)
        .patch(`/api/appointments/${appointmentId}/confirm`)
        .set("Authorization", `Bearer ${patientToken}`)
        .expect(403);
    });

    it("should allow admin to confirm appointment", async () => {
      const response = await request(app)
        .patch(`/api/appointments/${appointmentId}/confirm`)
        .set("Authorization", `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.data.status).toBe("confirmed");
    });
  });

  describe("PATCH /api/appointments/:id/complete", () => {
    let appointmentId;

    beforeEach(async () => {
      const appointment = await Appointment.create({
        patient: patientProfile._id,
        doctor: doctorProfile._id,
        appointmentDate: new Date(Date.now() - 86400000),
        appointmentTime: "10:00",
        status: "confirmed",
        reason: "Regular checkup",
      });
      appointmentId = appointment._id.toString();
    });

    it("should allow doctor to complete appointment", async () => {
      const response = await request(app)
        .patch(`/api/appointments/${appointmentId}/complete`)
        .set("Authorization", `Bearer ${doctorToken}`)
        .expect(200);

      expect(response.body.data.status).toBe("completed");
    });

    it("should reject patient completing appointment", async () => {
      await request(app)
        .patch(`/api/appointments/${appointmentId}/complete`)
        .set("Authorization", `Bearer ${patientToken}`)
        .expect(403);
    });
  });

  describe("PATCH /api/appointments/:id/cancel", () => {
    let appointmentId;

    beforeEach(async () => {
      const appointment = await Appointment.create({
        patient: patientProfile._id,
        doctor: doctorProfile._id,
        appointmentDate: new Date(Date.now() + 86400000),
        appointmentTime: "10:00",
        status: "pending",
        reason: "Regular checkup",
      });
      appointmentId = appointment._id.toString();
    });

    it("should allow patient to cancel", async () => {
      const response = await request(app)
        .patch(`/api/appointments/${appointmentId}/cancel`)
        .set("Authorization", `Bearer ${patientToken}`)
        .expect(200);

      expect(response.body.data.status).toBe("cancelled");
    });

    it("should allow doctor to cancel", async () => {
      const response = await request(app)
        .patch(`/api/appointments/${appointmentId}/cancel`)
        .set("Authorization", `Bearer ${doctorToken}`)
        .expect(200);

      expect(response.body.data.status).toBe("cancelled");
    });
  });

  describe("PATCH /api/appointments/:id/reschedule", () => {
    let appointmentId;

    beforeEach(async () => {
      const appointment = await Appointment.create({
        patient: patientProfile._id,
        doctor: doctorProfile._id,
        appointmentDate: new Date(Date.now() + 86400000),
        appointmentTime: "10:00",
        status: "confirmed",
        reason: "Regular checkup",
      });
      appointmentId = appointment._id.toString();
    });

    it("should reschedule and reset status to pending", async () => {
      const newDate = new Date(Date.now() + 172800000).toISOString();

      const response = await request(app)
        .patch(`/api/appointments/${appointmentId}/reschedule`)
        .set("Authorization", `Bearer ${patientToken}`)
        .send({ appointmentDate: newDate, appointmentTime: "14:00" })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.appointmentTime).toBe("14:00");
      expect(response.body.data.status).toBe("pending");
    });

    it("should reject missing date/time", async () => {
      const response = await request(app)
        .patch(`/api/appointments/${appointmentId}/reschedule`)
        .set("Authorization", `Bearer ${patientToken}`)
        .send({ appointmentTime: "14:00" })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it("should reject slot already taken by another appointment", async () => {
      const targetDate = new Date(Date.now() + 172800000);
      await Appointment.create({
        patient: patientProfile._id,
        doctor: doctorProfile._id,
        appointmentDate: targetDate,
        appointmentTime: "15:00",
        status: "confirmed",
        reason: "Another appointment",
      });

      const response = await request(app)
        .patch(`/api/appointments/${appointmentId}/reschedule`)
        .set("Authorization", `Bearer ${patientToken}`)
        .send({ appointmentDate: targetDate.toISOString(), appointmentTime: "15:00" })
        .expect(409);

      expect(response.body.message).toContain("unavailable");
    });
  });

  describe("GET /api/appointments/doctor/:doctorId", () => {
    beforeEach(async () => {
      await Appointment.create({
        patient: patientProfile._id,
        doctor: doctorProfile._id,
        appointmentDate: new Date(Date.now() + 86400000),
        appointmentTime: "10:00",
        status: "pending",
        reason: "Checkup 1",
      });
    });

    it("should return doctor's appointments", async () => {
      const response = await request(app)
        .get(`/api/appointments/doctor/${doctorProfile._id}`)
        .set("Authorization", `Bearer ${doctorToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBe(1);
    });
  });

  describe("GET /api/appointments/today", () => {
    beforeEach(async () => {
      await Appointment.create({
        patient: patientProfile._id,
        doctor: doctorProfile._id,
        appointmentDate: new Date(),
        appointmentTime: "10:00",
        status: "pending",
        reason: "Today's checkup",
      });
    });

    it("should return today's appointments", async () => {
      const response = await request(app)
        .get("/api/appointments/today")
        .set("Authorization", `Bearer ${doctorToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBe(1);
    });
  });

  describe("GET /api/appointments/statistics", () => {
    beforeEach(async () => {
      await Appointment.create([
        {
          patient: patientProfile._id,
          doctor: doctorProfile._id,
          appointmentDate: new Date(Date.now() + 86400000),
          appointmentTime: "10:00",
          status: "pending",
          reason: "Checkup 1",
        },
        {
          patient: patientProfile._id,
          doctor: doctorProfile._id,
          appointmentDate: new Date(Date.now() + 172800000),
          appointmentTime: "11:00",
          status: "pending",
          reason: "Checkup 2",
        },
      ]);
    });

    it("should return statistics for admin", async () => {
      const response = await request(app)
        .get("/api/appointments/statistics")
        .set("Authorization", `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(
        expect.arrayContaining([{ _id: "pending", count: 2 }])
      );
    });

    it("should reject non-admin", async () => {
      await request(app)
        .get("/api/appointments/statistics")
        .set("Authorization", `Bearer ${patientToken}`)
        .expect(403);
    });
  });
});