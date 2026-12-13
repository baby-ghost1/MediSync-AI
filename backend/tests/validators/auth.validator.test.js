import { describe, it, expect } from "@jest/globals";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  verifyEmailSchema,
} from "../../src/validators/auth.validator.js";

describe("Auth Validators", () => {
  describe("registerSchema", () => {
    it("should validate a valid registration payload", () => {
      const payload = {
        firstName: "John",
        lastName: "Doe",
        email: "john@example.com",
        password: "SecurePass123",
        phone: "9876543210",
        role: "patient",
      };

      const { error, value } = registerSchema.validate(payload);
      expect(error).toBeUndefined();
      expect(value.firstName).toBe("John");
      expect(value.lastName).toBe("Doe");
      expect(value.email).toBe("john@example.com");
      expect(value.role).toBe("patient");
    });

    it("should default role to patient when not provided", () => {
      const payload = {
        firstName: "John",
        lastName: "Doe",
        email: "john@example.com",
        password: "SecurePass123",
      };

      const { value } = registerSchema.validate(payload);
      expect(value.role).toBe("patient");
    });

    it("should reject invalid email", () => {
      const payload = {
        firstName: "John",
        lastName: "Doe",
        email: "invalid-email",
        password: "SecurePass123",
      };

      const { error } = registerSchema.validate(payload);
      expect(error).toBeDefined();
      expect(error.details[0].message).toContain("email");
    });

    it("should reject short password", () => {
      const payload = {
        firstName: "John",
        lastName: "Doe",
        email: "john@example.com",
        password: "short",
      };

      const { error } = registerSchema.validate(payload);
      expect(error).toBeDefined();
      expect(error.details[0].message).toContain("password");
    });

    it("should reject short firstName", () => {
      const payload = {
        firstName: "J",
        lastName: "Doe",
        email: "john@example.com",
        password: "SecurePass123",
      };

      const { error } = registerSchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should reject invalid role", () => {
      const payload = {
        firstName: "John",
        lastName: "Doe",
        email: "john@example.com",
        password: "SecurePass123",
        role: "invalid-role",
      };

      const { error } = registerSchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should trim whitespace from names", () => {
      const payload = {
        firstName: "  John  ",
        lastName: "  Doe  ",
        email: "john@example.com",
        password: "SecurePass123",
      };

      const { value } = registerSchema.validate(payload);
      expect(value.firstName).toBe("John");
      expect(value.lastName).toBe("Doe");
    });

    it("should lowercase email", () => {
      const payload = {
        firstName: "John",
        lastName: "Doe",
        email: "JOHN@EXAMPLE.COM",
        password: "SecurePass123",
      };

      const { value } = registerSchema.validate(payload);
      expect(value.email).toBe("john@example.com");
    });
  });

  describe("loginSchema", () => {
    it("should validate valid login credentials", () => {
      const payload = {
        email: "john@example.com",
        password: "SecurePass123",
      };

      const { error, value } = loginSchema.validate(payload);
      expect(error).toBeUndefined();
      expect(value.email).toBe("john@example.com");
    });

    it("should reject missing email", () => {
      const payload = {
        password: "SecurePass123",
      };

      const { error } = loginSchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should reject missing password", () => {
      const payload = {
        email: "john@example.com",
      };

      const { error } = loginSchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should reject invalid email format", () => {
      const payload = {
        email: "invalid-email",
        password: "SecurePass123",
      };

      const { error } = loginSchema.validate(payload);
      expect(error).toBeDefined();
    });
  });

  describe("forgotPasswordSchema", () => {
    it("should validate valid email", () => {
      const payload = { email: "john@example.com" };
      const { error } = forgotPasswordSchema.validate(payload);
      expect(error).toBeUndefined();
    });

    it("should reject invalid email", () => {
      const payload = { email: "invalid-email" };
      const { error } = forgotPasswordSchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should reject missing email", () => {
      const payload = {};
      const { error } = forgotPasswordSchema.validate(payload);
      expect(error).toBeDefined();
    });
  });

  describe("resetPasswordSchema", () => {
    it("should validate valid reset payload", () => {
      const payload = {
        token: "valid-reset-token",
        password: "NewSecurePass123",
      };

      const { error } = resetPasswordSchema.validate(payload);
      expect(error).toBeUndefined();
    });

    it("should reject missing token", () => {
      const payload = { password: "NewSecurePass123" };
      const { error } = resetPasswordSchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should reject short password", () => {
      const payload = {
        token: "valid-reset-token",
        password: "short",
      };
      const { error } = resetPasswordSchema.validate(payload);
      expect(error).toBeDefined();
    });
  });

  describe("changePasswordSchema", () => {
    it("should validate valid change password payload", () => {
      const payload = {
        currentPassword: "OldPass123",
        newPassword: "NewSecurePass123",
      };

      const { error } = changePasswordSchema.validate(payload);
      expect(error).toBeUndefined();
    });

    it("should reject missing current password", () => {
      const payload = { newPassword: "NewSecurePass123" };
      const { error } = changePasswordSchema.validate(payload);
      expect(error).toBeDefined();
    });

    it("should reject short new password", () => {
      const payload = {
        currentPassword: "OldPass123",
        newPassword: "short",
      };
      const { error } = changePasswordSchema.validate(payload);
      expect(error).toBeDefined();
    });
  });

  describe("verifyEmailSchema", () => {
    it("should validate valid token", () => {
      const payload = { token: "valid-verification-token" };
      const { error } = verifyEmailSchema.validate(payload);
      expect(error).toBeUndefined();
    });

    it("should reject missing token", () => {
      const payload = {};
      const { error } = verifyEmailSchema.validate(payload);
      expect(error).toBeDefined();
    });
  });
});