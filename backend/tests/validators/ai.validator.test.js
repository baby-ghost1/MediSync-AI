import { describe, it, expect } from "@jest/globals";
import {
  chatSchema,
  askSchema,
  symptomsSchema,
  medicineSchema,
  healthTipsSchema,
} from "../../src/validators/ai.validator.js";

describe("AI Validators", () => {
  describe("chatSchema", () => {
    it("should validate valid prompt", () => {
      const payload = { prompt: "What are the symptoms of diabetes?" };
      const { error } = chatSchema.validate(payload);
      expect(error).toBeUndefined();
    });

    it("should reject empty prompt", () => {
      const payload = { prompt: "" };
      const { error } = chatSchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should reject missing prompt", () => {
      const payload = {};
      const { error } = chatSchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should reject prompt exceeding max length", () => {
      const payload = { prompt: "a".repeat(10001) };
      const { error } = chatSchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should trim whitespace", () => {
      const payload = { prompt: "  What is diabetes?  " };
      const { value } = chatSchema.validate(payload);
      expect(value.prompt).toBe("What is diabetes?");
    });
  });

  describe("askSchema", () => {
    it("should validate valid question", () => {
      const payload = { question: "How does insulin work?" };
      const { error } = askSchema.validate(payload);
      expect(error).toBeUndefined();
    });

    it("should reject empty question", () => {
      const payload = { question: "" };
      const { error } = askSchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should reject question exceeding max length", () => {
      const payload = { question: "a".repeat(10001) };
      const { error } = askSchema.validate(payload);
      expect(error).toBeDefined();
    });
  });

  describe("symptomsSchema", () => {
    it("should validate valid symptoms", () => {
      const payload = { symptoms: "fever, cough, headache" };
      const { error } = symptomsSchema.validate(payload);
      expect(error).toBeUndefined();
    });

    it("should reject empty symptoms", () => {
      const payload = { symptoms: "" };
      const { error } = symptomsSchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should reject symptoms exceeding max length", () => {
      const payload = { symptoms: "a".repeat(5001) };
      const { error } = symptomsSchema.validate(payload);
      expect(error).toBeDefined();
    });
  });

  describe("medicineSchema", () => {
    it("should validate valid medicine name", () => {
      const payload = { medicine: "Paracetamol" };
      const { error } = medicineSchema.validate(payload);
      expect(error).toBeUndefined();
    });

    it("should reject empty medicine name", () => {
      const payload = { medicine: "" };
      const { error } = medicineSchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should reject medicine name exceeding max length", () => {
      const payload = { medicine: "a".repeat(501) };
      const { error } = medicineSchema.validate(payload);
      expect(error).toBeDefined();
    });
  });

  describe("healthTipsSchema", () => {
    it("should validate valid age and gender", () => {
      const payload = { age: 30, gender: "male" };
      const { error } = healthTipsSchema.validate(payload);
      expect(error).toBeUndefined();
    });

    it("should validate all gender options", () => {
      const genders = ["male", "female", "other"];
      for (const gender of genders) {
        const { error } = healthTipsSchema.validate({ age: 25, gender });
        expect(error).toBeUndefined();
      }
    });

    it("should reject invalid gender", () => {
      const payload = { age: 30, gender: "invalid" };
      const { error } = healthTipsSchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should reject age below minimum", () => {
      const payload = { age: -1, gender: "male" };
      const { error } = healthTipsSchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should reject age above maximum", () => {
      const payload = { age: 151, gender: "male" };
      const { error } = healthTipsSchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should reject non-integer age", () => {
      const payload = { age: 30.5, gender: "male" };
      const { error } = healthTipsSchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should reject missing age", () => {
      const payload = { gender: "male" };
      const { error } = healthTipsSchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should reject missing gender", () => {
      const payload = { age: 30 };
      const { error } = healthTipsSchema.validate(payload);
      expect(error).toBeDefined();
    });
  });
});