import { describe, it, expect, beforeEach } from "@jest/globals";
import request from "supertest";
import app from "../../src/app.js";
import User from "../../src/models/User.js";
import RefreshToken from "../../src/models/RefreshToken.js";

describe("Auth Controller Integration Tests", () => {
  const testUser = {
    firstName: "John",
    lastName: "Doe",
    email: "john@example.com",
    password: "SecurePass123",
    role: "patient",
  };

  beforeEach(async () => {
    await User.deleteMany({});
    await RefreshToken.deleteMany({});
  });

  describe("POST /api/auth/register", () => {
    it("should register a new user successfully", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send(testUser)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body).toHaveProperty("user");
      expect(response.body.user.email).toBe(testUser.email);
      expect(response.body.user.firstName).toBe(testUser.firstName);
      expect(response.body).toHaveProperty("token");
      // Refresh token must NOT be in the response body
      expect(response.body).not.toHaveProperty("refreshToken");
      const cookies = response.headers["set-cookie"].join(";");
      expect(cookies).toContain("refreshToken=");
      expect(cookies).toContain("HttpOnly");
    });

    it("should store only a hash of the refresh token", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send(testUser)
        .expect(201);

      const cookieHeader = response.headers["set-cookie"].find((c) => c.startsWith("refreshToken="));
      const rawToken = cookieHeader.split(";")[0].split("=")[1];

      const stored = await RefreshToken.findOne({ user: response.body.user._id });
      expect(stored).not.toBeNull();
      expect(stored.tokenHash).not.toBe(rawToken);
      expect(stored.tokenHash).toBe(RefreshToken.hashToken(rawToken));
      expect(stored.revoked).toBe(false);
    });

    it("should reject registration with existing email", async () => {
      await User.create(testUser);

      const response = await request(app)
        .post("/api/auth/register")
        .send(testUser)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain("already exists");
    });

    it("should reject invalid email format", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({ ...testUser, email: "invalid-email" })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.code).toBeDefined();
    });

    it("should reject short password", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({ ...testUser, password: "short" })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it("should reject missing required fields", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({ email: "test@example.com" })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it("should default role to patient", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({ ...testUser, email: "new@example.com" })
        .expect(201);

      expect(response.body.user.role).toBe("patient");
    });

    it("should allow doctor role registration", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({ ...testUser, email: "doctor@example.com", role: "doctor" })
        .expect(201);

      expect(response.body.user.role).toBe("doctor");
    });

    it("should reject admin role registration", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({ ...testUser, email: "admin@example.com", role: "admin" })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it("should never expose password in response", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send(testUser)
        .expect(201);

      expect(response.body.user).not.toHaveProperty("password");
    });
  });

  describe("POST /api/auth/login", () => {
    beforeEach(async () => {
      await request(app).post("/api/auth/register").send(testUser);
    });

    it("should login successfully with valid credentials", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({ email: testUser.email, password: testUser.password })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body).toHaveProperty("user");
      expect(response.body).toHaveProperty("token");
      expect(response.body).not.toHaveProperty("refreshToken");
      expect(response.headers["set-cookie"]).toBeDefined();
    });

    it("should reject wrong password", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({ email: testUser.email, password: "WrongPass123" })
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it("should reject non-existent user", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({ email: "nonexistent@example.com", password: testUser.password })
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it("should lock the account after repeated failures", async () => {
      for (let i = 0; i < 5; i++) {
        await request(app)
          .post("/api/auth/login")
          .send({ email: testUser.email, password: "WrongPass123" });
      }

      const response = await request(app)
        .post("/api/auth/login")
        .send({ email: testUser.email, password: testUser.password })
        .expect(429);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain("locked");
    });

    it("should update lastLogin on successful login", async () => {
      const userBefore = await User.findOne({ email: testUser.email });
      expect(userBefore.lastLogin).toBeFalsy();

      await request(app)
        .post("/api/auth/login")
        .send({ email: testUser.email, password: testUser.password })
        .expect(200);

      const userAfter = await User.findOne({ email: testUser.email });
      expect(userAfter.lastLogin).toBeTruthy();
    });
  });

  describe("GET /api/auth/me", () => {
    let token;
    let userId;

    beforeEach(async () => {
      const registerRes = await request(app)
        .post("/api/auth/register")
        .send(testUser);
      token = registerRes.body.token;
      userId = registerRes.body.user._id;
    });

    it("should return current user profile with valid token", async () => {
      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data._id).toBe(userId);
      expect(response.body.data.email).toBe(testUser.email);
      expect(response.body.data).not.toHaveProperty("password");
    });

    it("should reject request without token", async () => {
      const response = await request(app)
        .get("/api/auth/me")
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it("should reject invalid token", async () => {
      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", "Bearer invalid-token")
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it("should reject token for deleted user", async () => {
      await User.findByIdAndDelete(userId);

      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${token}`)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe("POST /api/auth/logout", () => {
    let agent;
    let token;

    beforeEach(async () => {
      agent = request.agent(app);
      const registerRes = await agent.post("/api/auth/register").send(testUser);
      token = registerRes.body.token;
    });

    it("should logout successfully", async () => {
      const response = await agent
        .post("/api/auth/logout")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it("should revoke the refresh token in database", async () => {
      await agent
        .post("/api/auth/logout")
        .set("Authorization", `Bearer ${token}`);

      const storedToken = await RefreshToken.findOne({ revoked: false });
      expect(storedToken).toBeNull();
    });

    it("should reject logout without auth", async () => {
      const response = await request(app)
        .post("/api/auth/logout")
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe("POST /api/auth/refresh-token", () => {
    let agent;

    beforeEach(async () => {
      agent = request.agent(app);
      await agent.post("/api/auth/register").send(testUser);
    });

    it("should issue new tokens using the refresh cookie", async () => {
      const response = await agent
        .post("/api/auth/refresh-token")
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body).toHaveProperty("token");
      expect(response.body).not.toHaveProperty("refreshToken");
    });

    it("should rotate the refresh token (old one revoked)", async () => {
      const before = await RefreshToken.find({ revoked: false });

      await agent.post("/api/auth/refresh-token").expect(200);

      const after = await RefreshToken.find({ revoked: false });
      expect(after.length).toBe(1);
      expect(after[0].tokenHash).not.toBe(before[0].tokenHash);

      const revoked = await RefreshToken.findOne({ tokenHash: before[0].tokenHash });
      expect(revoked.revoked).toBe(true);
    });

    it("should reject invalid refresh token", async () => {
      const response = await request(app)
        .post("/api/auth/refresh-token")
        .send({ refreshToken: "invalid-token" })
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it("should reject expired refresh token", async () => {
      await RefreshToken.updateMany({}, { expiresAt: new Date(Date.now() - 1000) });

      const response = await agent
        .post("/api/auth/refresh-token")
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it("should reject missing refresh token", async () => {
      const response = await request(app)
        .post("/api/auth/refresh-token")
        .send({})
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe("POST /api/auth/forgot-password", () => {
    beforeEach(async () => {
      await request(app).post("/api/auth/register").send(testUser);
    });

    it("should accept valid email", async () => {
      const response = await request(app)
        .post("/api/auth/forgot-password")
        .send({ email: testUser.email })
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it("should not reveal if email exists", async () => {
      const response = await request(app)
        .post("/api/auth/forgot-password")
        .send({ email: "nonexistent@example.com" })
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it("should reject invalid email format", async () => {
      const response = await request(app)
        .post("/api/auth/forgot-password")
        .send({ email: "invalid-email" })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe("POST /api/auth/reset-password", () => {
    let resetToken;

    beforeEach(async () => {
      await request(app).post("/api/auth/register").send(testUser);
      const user = await User.findOne({ email: testUser.email });
      const crypto = await import("crypto");
      resetToken = crypto.randomBytes(32).toString("hex");
      user.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex");
      user.resetPasswordExpire = new Date(Date.now() + 3600000);
      await user.save();
    });

    it("should reset password with valid token", async () => {
      const response = await request(app)
        .post("/api/auth/reset-password")
        .send({ token: resetToken, password: "NewSecurePass123" })
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it("should reject invalid token", async () => {
      const response = await request(app)
        .post("/api/auth/reset-password")
        .send({ token: "invalid-token", password: "NewSecurePass123" })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it("should reject expired token", async () => {
      const user = await User.findOne({ email: testUser.email });
      user.resetPasswordExpire = new Date(Date.now() - 1000);
      await user.save();

      const response = await request(app)
        .post("/api/auth/reset-password")
        .send({ token: resetToken, password: "NewSecurePass123" })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it("should reject short new password", async () => {
      const response = await request(app)
        .post("/api/auth/reset-password")
        .send({ token: resetToken, password: "short" })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe("POST /api/auth/verify-email", () => {
    let verifyToken;

    beforeEach(async () => {
      await request(app).post("/api/auth/register").send(testUser);
      const user = await User.findOne({ email: testUser.email });
      const crypto = await import("crypto");
      verifyToken = crypto.randomBytes(32).toString("hex");
      user.verifyToken = crypto.createHash("sha256").update(verifyToken).digest("hex");
      user.verifyTokenExpire = new Date(Date.now() + 3600000);
      user.isVerified = false;
      await user.save();
    });

    it("should verify email with valid token", async () => {
      const response = await request(app)
        .post("/api/auth/verify-email")
        .send({ token: verifyToken })
        .expect(200);

      expect(response.body.success).toBe(true);

      const user = await User.findOne({ email: testUser.email });
      expect(user.isVerified).toBe(true);
    });

    it("should reject invalid token", async () => {
      const response = await request(app)
        .post("/api/auth/verify-email")
        .send({ token: "invalid-token" })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe("POST /api/auth/change-password", () => {
    let token;

    beforeEach(async () => {
      const registerRes = await request(app)
        .post("/api/auth/register")
        .send(testUser);
      token = registerRes.body.token;
    });

    it("should change password with valid current password", async () => {
      const response = await request(app)
        .patch("/api/auth/change-password")
        .set("Authorization", `Bearer ${token}`)
        .send({ currentPassword: testUser.password, newPassword: "NewSecurePass123" })
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it("should revoke all refresh tokens after password change", async () => {
      await request(app)
        .patch("/api/auth/change-password")
        .set("Authorization", `Bearer ${token}`)
        .send({ currentPassword: testUser.password, newPassword: "NewSecurePass123" })
        .expect(200);

      const active = await RefreshToken.countDocuments({ revoked: false });
      expect(active).toBe(0);
    });

    it("should reject wrong current password", async () => {
      const response = await request(app)
        .patch("/api/auth/change-password")
        .set("Authorization", `Bearer ${token}`)
        .send({ currentPassword: "WrongPass123", newPassword: "NewSecurePass123" })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it("should reject short new password", async () => {
      const response = await request(app)
        .patch("/api/auth/change-password")
        .set("Authorization", `Bearer ${token}`)
        .send({ currentPassword: testUser.password, newPassword: "short" })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it("should reject missing auth", async () => {
      const response = await request(app)
        .patch("/api/auth/change-password")
        .send({ currentPassword: testUser.password, newPassword: "NewSecurePass123" })
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });
});