import AuditService from "../services/audit.service.js";
import logger from "../services/logger.service.js";

/**
 * Actions considered sensitive enough to be logged automatically.
 * Matched against "<METHOD> <path prefix>".
 */
const SENSITIVE_ROUTES = [
  { method: "POST", path: "/api/auth/login", action: "AUTH_LOGIN" },
  { method: "POST", path: "/api/auth/register", action: "AUTH_REGISTER" },
  { method: "POST", path: "/api/auth/logout", action: "AUTH_LOGOUT" },
  { method: "POST", path: "/api/auth/forgot-password", action: "AUTH_FORGOT_PASSWORD" },
  { method: "POST", path: "/api/auth/reset-password", action: "AUTH_RESET_PASSWORD" },
  { method: "POST", path: "/api/auth/change-password", action: "AUTH_CHANGE_PASSWORD" },
  { method: "DELETE", path: "/api/auth/account", action: "ACCOUNT_DELETE" },
];

const matchSensitiveRoute = (req) => {
  const fullPath = `${req.baseUrl || ""}${req.path || ""}`;
  return SENSITIVE_ROUTES.find(
    (r) => r.method === req.method && fullPath.startsWith(r.path)
  );
};

/**
 * Logs sensitive actions to the audit trail after the response finishes.
 * Does not block the request and never throws.
 */
const auditLogger = (req, res, next) => {
  const match = matchSensitiveRoute(req);

  if (!match) return next();

  res.on("finish", () => {
    const success = res.statusCode < 400;

    AuditService.log({
      actor: req.user?._id || null,
      action: success ? match.action : `${match.action}_FAILED`,
      metadata: {
        method: req.method,
        path: req.originalUrl,
        statusCode: res.statusCode,
        requestId: req.id,
      },
      ip: req.ip || "",
      userAgent: req.headers["user-agent"] || "",
    }).catch((error) => {
      logger.error("Audit log failed:", error?.message || error);
    });
  });

  next();
};

export default auditLogger;