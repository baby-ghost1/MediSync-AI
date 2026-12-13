import mongoose from "mongoose";
import crypto from "crypto";

const refreshTokenSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    tokenHash: {
      type: String,
      required: true,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    revoked: {
      type: Boolean,
      default: false,
    },

    revokedAt: Date,

    replacedByTokenHash: String,

    userAgent: String,

    ip: String,
  },
  {
    timestamps: true,
  }
);

// TTL index for automatic cleanup
refreshTokenSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

// Compound index for token lookup
refreshTokenSchema.index({ tokenHash: 1, revoked: 1 });

// Static method to hash token
refreshTokenSchema.statics.hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

// Instance method to verify token
refreshTokenSchema.methods.verifyToken = function (token) {
  const hash = crypto.createHash("sha256").update(token).digest("hex");
  return this.tokenHash === hash;
};

export default mongoose.model("RefreshToken", refreshTokenSchema);