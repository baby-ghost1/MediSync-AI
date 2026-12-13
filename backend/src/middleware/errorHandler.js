import { ERROR_CODES, codeForStatus } from "../utils/errorCodes.js";

const errorHandler = (
  err,
  req,
  res,
  next
) => {
  let statusCode =
    err.statusCode || 500;

  let message =
    err.message ||
    "Internal Server Error";

  let code = err.code || null;

  if (err.name === "ValidationError") {
    statusCode = 400;

    message = Object.values(
      err.errors
    )
      .map((item) => item.message)
      .join(", ");

    code = ERROR_CODES.VALIDATION_ERROR;
  }

  if (err.name === "CastError") {
    statusCode = 400;

    message = "Invalid resource id.";

    code = ERROR_CODES.INVALID_ID;
  }

  if (err.code === 11000) {
    statusCode = 409;

    message = `${Object.keys(
      err.keyValue
    )} already exists.`;

    code = ERROR_CODES.DUPLICATE_KEY;
  }

  if (err.name === "JsonWebTokenError") {
    statusCode = 401;

    message = "Invalid token.";

    code = ERROR_CODES.AUTH_TOKEN_INVALID;
  }

  if (err.name === "TokenExpiredError") {
    statusCode = 401;

    message = "Token expired.";

    code = ERROR_CODES.AUTH_TOKEN_EXPIRED;
  }

  let errors;

  if (err.name === "ValidationError") {
    errors = err.errors;
  } else if (err.errors && typeof err.errors === "object" && !Array.isArray(err.errors)) {
    errors = err.errors;
  } else if (Array.isArray(err.errors) && err.errors.length > 0) {
    errors = err.errors;
  }

  if (!code || typeof code !== "string") {
    code = codeForStatus(statusCode);
  }

  res.status(statusCode).json({
    success: false,

    code,

    message,

    ...(errors && { errors }),

    ...(process.env.NODE_ENV !==
      "production" && {
      stack: err.stack,
    }),
  });
};

export default errorHandler;