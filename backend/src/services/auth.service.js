import crypto from "crypto";
import jwt from "jsonwebtoken";

import {
  UserRepository,
  PatientRepository,
  DoctorRepository,
} from "../repositories/index.js";

import {
  ApiError,
  sendToken,
} from "../utils/index.js";

import { sendEmail } from "../config/mailer.js";

import { AuditService } from "./index.js";

import RefreshToken from "../models/RefreshToken.js";

const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_DURATION_MINUTES = 15;
const REFRESH_TOKEN_EXPIRY_DAYS = 30;
const ACCESS_TOKEN_EXPIRY_DAYS = 7;

class AuthService {
  /* ==========================================
      Register
  ========================================== */
  async register(body, res) {
    const {
      firstName,
      lastName,
      email,
      password,
      phone,
      role,
    } = body;

    const exists = await UserRepository.emailExists(email);

    if (exists) {
      throw new ApiError(409, "Email already exists.");
    }

    const user = await UserRepository.create({
      firstName,
      lastName,
      email,
      password,
      phone,
      role,
    });

    if (role === "patient") {
      await PatientRepository.create({ user: user._id });
    }

    if (role === "doctor") {
      await DoctorRepository.create({ user: user._id });
    }

    const verifyToken = crypto.randomBytes(32).toString("hex");
    const verifyTokenHash = crypto
      .createHash("sha256")
      .update(verifyToken)
      .digest("hex");

    user.verifyToken = verifyTokenHash;
    user.verifyTokenExpire = Date.now() + 1000 * 60 * 60 * 24;

    await user.save();

    await sendEmail({
      to: user.email,
      subject: "Verify your account",
      html: `
        <h2>Welcome to MediSync AI</h2>
        <p>Please verify your account.</p>
        <a href="${process.env.CLIENT_URL}/verify-email/${verifyToken}">
          Verify Email
        </a>
      `,
    });

    return sendToken(res, user, 201, "Registration successful.");
  }

  /* ==========================================
      Login
  ========================================== */
  async login(email, password, res, ip = "", userAgent = "") {
    const user = await UserRepository.findByEmail(email);

    if (!user) {
      throw new ApiError(401, "Invalid email or password.");
    }

    if (user.lockUntil && user.lockUntil > new Date()) {
      const remaining = Math.ceil((user.lockUntil - new Date()) / 1000 / 60);
      throw new ApiError(429, `Account temporarily locked. Try again in ${remaining} minutes.`);
    }

    const matched = await user.comparePassword(password);

    if (!matched) {
      user.loginAttempts = (user.loginAttempts || 0) + 1;

      if (user.loginAttempts >= MAX_LOGIN_ATTEMPTS) {
        user.lockUntil = new Date(Date.now() + LOCK_DURATION_MINUTES * 60 * 1000);
        user.loginAttempts = 0;
        await user.save();

        AuditService.log({
          actor: user._id,
          action: "LOGIN_FAIL",
          metadata: { reason: "Account locked after max attempts", ip },
          ip,
          userAgent,
        });

        throw new ApiError(429, `Account locked for ${LOCK_DURATION_MINUTES} minutes due to too many failed attempts.`);
      }

      await user.save();

      AuditService.log({
        actor: user._id,
        action: "LOGIN_FAIL",
        metadata: { attempt: user.loginAttempts, ip },
        ip,
        userAgent,
      });

      throw new ApiError(401, "Invalid email or password.");
    }

    if (user.role === "admin") {
      throw new ApiError(403, "Admins must use the Admin Portal login.");
    }

    if (user.isBlocked) {
      throw new ApiError(403, "Account blocked.");
    }

    user.loginAttempts = 0;
    user.lockUntil = null;
    await user.save();

    await UserRepository.updateLastLogin(user._id);

    AuditService.log({
      actor: user._id,
      action: "LOGIN_SUCCESS",
      metadata: { ip },
      ip,
      userAgent,
    });

    return sendToken(res, user, 200, "Login successful.");
  }

  /* ==========================================
      Current User
  ========================================== */
  async me(userId) {
    const user = await UserRepository.getProfile(userId);

    if (!user) {
      throw new ApiError(404, "User not found.");
    }

    return user;
  }

  /* ==========================================
      Logout
  ========================================== */
  async logout(userId, res, refreshToken = null) {
    if (refreshToken) {
      const tokenHash = RefreshToken.hashToken(refreshToken);
      await RefreshToken.findOneAndUpdate(
        { tokenHash, user: userId, revoked: false },
        { revoked: true, revokedAt: new Date() }
      );
    } else {
      await RefreshToken.updateMany(
        { user: userId, revoked: false },
        { revoked: true, revokedAt: new Date() }
      );
    }

    res.clearCookie("token", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict" });
    res.clearCookie("refreshToken", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict" });

    return { success: true, message: "Logged out successfully." };
  }

  /* ==========================================
      Refresh Token (with rotation)
  ========================================== */
  async refreshToken(refreshToken, res, ip = "", userAgent = "") {
    if (!refreshToken) {
      throw new ApiError(401, "Refresh token is required.");
    }

    const tokenHash = RefreshToken.hashToken(refreshToken);

    const storedToken = await RefreshToken.findOne({
      tokenHash,
      revoked: false,
      expiresAt: { $gt: new Date() },
    }).populate("user");

    if (!storedToken) {
      // Possible token reuse attack - revoke all user tokens
      await RefreshToken.updateMany(
        { user: storedToken?.user?._id, revoked: false },
        { revoked: true, revokedAt: new Date() }
      );
      throw new ApiError(401, "Invalid or expired refresh token.");
    }

    const user = storedToken.user;
    if (!user || user.isBlocked) {
      throw new ApiError(403, "Account blocked or not found.");
    }

    // Revoke current token
    storedToken.revoked = true;
    storedToken.revokedAt = new Date();
    await storedToken.save();

    // Generate new token pair (rotation)
    const newAccessToken = user.generateAccessToken();
    const newRefreshToken = user.generateRefreshToken();
    const newTokenHash = RefreshToken.hashToken(newRefreshToken);

    // Store new refresh token with reference to old one
    await RefreshToken.create({
      user: user._id,
      tokenHash: newTokenHash,
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000),
      replacedByTokenHash: newTokenHash,
      userAgent,
      ip,
    });

    // Set cookies
    res.cookie("token", newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: ACCESS_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000,
    });

    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000,
    });

    // Return only access token in body (refresh token only in httpOnly cookie)
    const safeUser = user.toObject ? user.toObject() : { ...user };
    delete safeUser.password;
    delete safeUser.refreshToken;
    delete safeUser.verifyToken;
    delete safeUser.verifyTokenExpire;
    delete safeUser.resetPasswordToken;
    delete safeUser.resetPasswordExpire;
    delete safeUser.loginAttempts;
    delete safeUser.lockUntil;

    return res.status(200).json({
      success: true,
      message: "Token refreshed successfully.",
      token: newAccessToken,
      user: safeUser,
    });
  }

  /* ==========================================
      Verify Email
  ========================================== */
  async verifyEmail(token) {
    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");
    const user = await UserRepository.findByVerificationToken(tokenHash);

    if (!user) {
      throw new ApiError(400, "Verification link expired.");
    }

    user.isVerified = true;
    user.verifyToken = undefined;
    user.verifyTokenExpire = undefined;

    await user.save();

    return { success: true, message: "Email verified successfully." };
  }

  /* ==========================================
      Forgot Password
  ========================================== */
  async forgotPassword(email) {
    const user = await UserRepository.findOne({ email });

    if (user) {
      const token = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

      user.resetPasswordToken = tokenHash;
      user.resetPasswordExpire = Date.now() + 1000 * 60 * 15;

      await user.save();

      await sendEmail({
        to: user.email,
        subject: "Reset Password",
        html: `
          <h2>Password Reset</h2>
          <a href="${process.env.CLIENT_URL}/reset-password/${token}">
            Reset Password
          </a>
        `,
      });
    }

    return {
      success: true,
      message: "If the account exists, a reset link has been sent.",
    };
  }

  /* ==========================================
      Reset Password
  ========================================== */
  async resetPassword(token, password) {
    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");
    const user = await UserRepository.findByResetToken(tokenHash);

    if (!user) {
      throw new ApiError(400, "Invalid reset token.");
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    // Revoke all refresh tokens
    await RefreshToken.updateMany(
      { user: user._id, revoked: false },
      { revoked: true, revokedAt: new Date() }
    );

    return {
      success: true,
      message: "Password updated successfully.",
    };
  }

  /* ==========================================
      Change Password
  ========================================== */
  async changePassword(userId, currentPassword, newPassword) {
    const user = await UserRepository.findByIdWithPassword(userId);

    if (!user) {
      throw new ApiError(404, "User not found.");
    }

    const matched = await user.comparePassword(currentPassword);

    if (!matched) {
      throw new ApiError(400, "Current password is incorrect.");
    }

    user.password = newPassword;
    await user.save();

    // Revoke all refresh tokens
    await RefreshToken.updateMany(
      { user: user._id, revoked: false },
      { revoked: true, revokedAt: new Date() }
    );

    return {
      success: true,
      message: "Password changed successfully.",
    };
  }

  /* ==========================================
      Update Profile
  ========================================== */
  async updateProfile(userId, payload) {
    const user = await UserRepository.updateProfile(userId, payload);

    if (!user) {
      throw new ApiError(404, "User not found.");
    }

    return user;
  }

  /* ==========================================
      Upload Avatar
  ========================================== */
  async uploadAvatar(userId, avatar) {
    const user = await UserRepository.updateAvatar(userId, avatar);

    if (!user) {
      throw new ApiError(404, "User not found.");
    }

    return user;
  }

  /* ==========================================
      Delete Account
  ========================================== */
  async deleteAccount(userId) {
    const user = await UserRepository.findByIdAndDelete(userId);

    if (!user) {
      throw new ApiError(404, "User not found.");
    }

    // Revoke all refresh tokens
    await RefreshToken.updateMany(
      { user: userId, revoked: false },
      { revoked: true, revokedAt: new Date() }
    );

    return {
      success: true,
      message: "Account deleted successfully.",
    };
  }

  /* ==========================================
      Revoke All User Tokens (Admin/Security)
  ========================================== */
  async revokeAllUserTokens(userId) {
    await RefreshToken.updateMany(
      { user: userId, revoked: false },
      { revoked: true, revokedAt: new Date() }
    );
    return { success: true, message: "All sessions revoked." };
  }
}

export default new AuthService();