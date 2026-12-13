class ApiError extends Error {
  constructor(
    statusCode,
    message = "Something went wrong",
    errors = [],
    code = null
  ) {
    super(message);

    this.success = false;

    this.statusCode =
      statusCode;

    this.errors = errors;

    this.code = code;

    Error.captureStackTrace(
      this,
      this.constructor
    );
  }
}

export default ApiError;