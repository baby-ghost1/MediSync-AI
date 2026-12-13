import { describe, it, expect } from "@jest/globals";
import {
  createAppointmentSchema,
  updateAppointmentSchema,
  appointmentStatusSchema,
  rescheduleAppointmentSchema,
  appointmentQuerySchema,
} from "../../src/validators/appointment.validator.js";

describe("Appointment Validators", () => {
  const validObjectId = "507f1f77bcf86cd799439011";

  describe("createAppointmentSchema", () => {
    it("should validate a valid appointment creation payload", () => {
      const payload = {
        doctorId: validObjectId,
        date: new Date(Date.now() + 86400000).toISOString(), // tomorrow
        time: "10:00",
        reason: "Regular health checkup",
        notes: "No specific concerns",
      };

      const { error, value } = createAppointmentSchema.validate(payload);
      expect(error).toBeUndefined();
      expect(value.doctorId).toBe(validObjectId);
      expect(value.time).toBe("10:00");
      expect(value.reason).toBe("Regular health checkup");
    });

    it("should reject invalid doctorId format", () => {
      const payload = {
        doctorId: "invalid-id",
        date: new Date(Date.now() + 86400000).toISOString(),
        time: "10:00",
        reason: "Regular health checkup",
      };

      const { error } = createAppointmentSchema.validate(payload);
      expect(error).toBeDefined();
      expect(error.details[0].message).toContain("doctorId");
    });

    it("should reject missing doctorId", () => {
      const payload = {
        date: new Date(Date.now() + 86400000).toISOString(),
        time: "10:00",
        reason: "Regular health checkup",
      };

      const { error } = createAppointmentSchema.validate(payload);
      expect(error).toBeDefined();
      expect(error.details[0].message).toContain("Doctor is required");
    });

    it("should reject short reason", () => {
      const payload = {
        doctorId: validObjectId,
        date: new Date(Date.now() + 86400000).toISOString(),
        time: "10:00",
        reason: "Short",
      };

      const { error } = createAppointmentSchema.validate(payload);
      expect(error).toBeDefined();
      expect(error.details[0].message).toContain("at least 10 characters");
    });

    it("should reject reason exceeding max length", () => {
      const payload = {
        doctorId: validObjectId,
        date: new Date(Date.now() + 86400000).toISOString(),
        time: "10:00",
        reason: "a".repeat(1001),
      };

      const { error } = createAppointmentSchema.validate(payload);
      expect(error).toBeDefined();
      expect(error.details[0].message).toContain("must not exceed 1000 characters");
    });

    it("should allow optional notes", () => {
      const payload = {
        doctorId: validObjectId,
        date: new Date(Date.now() + 86400000).toISOString(),
        time: "10:00",
        reason: "Regular health checkup",
        notes: "",
      };

      const { error } = createAppointmentSchema.validate(payload);
      expect(error).toBeUndefined();
    });
  });

  describe("updateAppointmentSchema", () => {
    it("should validate valid update payload", () => {
      const payload = {
        appointmentDate: new Date(Date.now() + 86400000).toISOString(),
        appointmentTime: "11:00",
        reason: "Updated reason for visit",
        status: "confirmed",
        notes: "Updated notes",
      };

      const { error } = updateAppointmentSchema.validate(payload);
      expect(error).toBeUndefined();
    });

    it("should require at least one field", () => {
      const payload = {};
      const { error } = updateAppointmentSchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should validate status enum", () => {
      const payload = { status: "invalid-status" };
      const { error } = updateAppointmentSchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should accept valid status values", () => {
      const validStatuses = ["pending", "confirmed", "completed", "cancelled"];
      for (const status of validStatuses) {
        const { error } = updateAppointmentSchema.validate({ status });
        expect(error).toBeUndefined();
      }
    });

    it("should accept symptoms array", () => {
      const payload = { symptoms: ["fever", "cough", "headache"] };
      const { error } = updateAppointmentSchema.validate(payload);
      expect(error).toBeUndefined();
    });
  });

  describe("appointmentStatusSchema", () => {
    it("should validate valid status", () => {
      const payload = { status: "confirmed" };
      const { error } = appointmentStatusSchema.validate(payload);
      expect(error).toBeUndefined();
    });

    it("should reject invalid status", () => {
      const payload = { status: "invalid" };
      const { error } = appointmentStatusSchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should require status", () => {
      const payload = {};
      const { error } = appointmentStatusSchema.validate(payload);
      expect(error).toBeDefined();
    });
  });

  describe("rescheduleAppointmentSchema", () => {
    it("should validate valid reschedule payload", () => {
      const payload = {
        appointmentDate: new Date(Date.now() + 86400000).toISOString(),
        appointmentTime: "14:00",
      };

      const { error } = rescheduleAppointmentSchema.validate(payload);
      expect(error).toBeUndefined();
    });

    it("should reject missing date", () => {
      const payload = { appointmentTime: "14:00" };
      const { error } = rescheduleAppointmentSchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should reject missing time", () => {
      const payload = { appointmentDate: new Date(Date.now() + 86400000).toISOString() };
      const { error } = rescheduleAppointmentSchema.validate(payload);
      expect(error).toBeDefined();
    });
  });

  describe("appointmentQuerySchema", () => {
    it("should validate valid query params", () => {
      const payload = {
        page: 1,
        limit: 20,
        status: "confirmed",
        doctor: validObjectId,
        patient: validObjectId,
      };

      const { error } = appointmentQuerySchema.validate(payload);
      expect(error).toBeUndefined();
    });

    it("should validate page minimum", () => {
      const payload = { page: 0 };
      const { error } = appointmentQuerySchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should validate limit maximum", () => {
      const payload = { limit: 101 };
      const { error } = appointmentQuerySchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should validate status enum", () => {
      const payload = { status: "invalid" };
      const { error } = appointmentQuerySchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should accept all valid status values", () => {
      const validStatuses = ["pending", "confirmed", "completed", "cancelled"];
      for (const status of validStatuses) {
        const { error } = appointmentQuerySchema.validate({ status });
        expect(error).toBeUndefined();
      }
    });
  });
});