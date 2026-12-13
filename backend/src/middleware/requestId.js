import crypto from "crypto";

/**
 * Attaches a unique request id to every request for log correlation.
 * Honors an incoming X-Request-Id (e.g. from a proxy) when present.
 */
const requestId = (req, res, next) => {
  const incoming = req.headers["x-request-id"];

  const id =
    typeof incoming === "string" && incoming.length > 0 && incoming.length <= 128
      ? incoming
      : crypto.randomUUID();

  req.id = id;
  res.setHeader("X-Request-Id", id);

  next();
};

export default requestId;