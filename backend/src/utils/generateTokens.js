import crypto from "crypto";
import jwt from "jsonwebtoken";

export const generateAccessToken = (
  user
) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn:
        process.env.JWT_EXPIRES_IN,
    }
  );
};

export const generateRefreshToken = (
  user
) => {
  return jwt.sign(
    {
      id: user._id,
      // Unique id ensures every refresh token is distinct, so
      // rotation always produces a new token hash.
      jti: crypto.randomUUID(),
    },
    process.env
      .REFRESH_TOKEN_SECRET,
    {
      expiresIn:
        process.env
          .REFRESH_TOKEN_EXPIRES_IN,
    }
  );
};