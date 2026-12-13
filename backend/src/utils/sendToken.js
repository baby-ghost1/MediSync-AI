import {
  generateAccessToken,
  generateRefreshToken,
} from "./generateTokens.js";

import RefreshToken from "../models/RefreshToken.js";

const ACCESS_TOKEN_MAX_AGE = 7 * 24 * 60 * 60 * 1000;
const REFRESH_TOKEN_MAX_AGE = 30 * 24 * 60 * 60 * 1000;

const cookieOptions = (maxAge) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge,
});

const sendToken = async (
  res,
  user,
  statusCode = 200,
  message = "Success"
) => {
  const token = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  // Store only the hash of the refresh token (never the raw token)
  await RefreshToken.create({
    user: user._id,
    tokenHash: RefreshToken.hashToken(refreshToken),
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_MAX_AGE),
  });

  // Tokens are delivered via httpOnly cookies only
  res.cookie("token", token, cookieOptions(ACCESS_TOKEN_MAX_AGE));
  res.cookie("refreshToken", refreshToken, cookieOptions(REFRESH_TOKEN_MAX_AGE));

  const safeUser = user.toObject ? user.toObject() : { ...user };

  delete safeUser.password;
  delete safeUser.refreshToken;
  delete safeUser.verifyToken;
  delete safeUser.verifyTokenExpire;
  delete safeUser.resetPasswordToken;
  delete safeUser.resetPasswordExpire;
  delete safeUser.loginAttempts;
  delete safeUser.lockUntil;

  return res.status(statusCode).json({
    success: true,
    message,
    token,
    user: safeUser,
  });
};

export default sendToken;