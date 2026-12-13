# MediSync AI

A role-based healthcare workspace for appointments, medical records, prescriptions, and AI-assisted health information.

**Live app:** [app-medisync.vercel.app](https://app-medisync.vercel.app)

## What it is

MediSync AI gives patients, doctors, and administrators separate workspaces over the same data:

- **Patients** find doctors, book appointments, keep reports and prescriptions together, and use AI tools for general health information.
- **Doctors** manage their appointment queue, review patient context, write prescriptions, and request plain-language summaries of reports.
- **Administrators** approve doctor accounts, monitor activity, and inspect the audit trail.

The product is built as a real, working application. It is not a licensed healthcare provider, and it is not certified for protected health information. See [Security and compliance](#security-and-compliance).

## Features

### Patient workspace

- Doctor search and appointment booking with slot availability checks
- Appointment history, rescheduling, and cancellation
- Medical records, reports, and prescriptions
- In-app notifications with unread counts
- Profile, emergency contact, and medical details
- AI symptom checker, medicine information, health tips, report summary, and health score - all educational, with disclaimers

### Doctor workspace

- Today's schedule and appointment queue
- Patient detail view with visit history and records
- Prescription creation and reusable templates
- Consultation notes
- AI report analysis and summaries

### Admin workspace

- Doctor approval workflow
- User management
- Appointment, report, and prescription oversight
- Audit logs with actor, action, resource, and request ID
- Platform analytics and settings

### AI guardrails

Prompts are centralised in a reviewable prompt file and sent to Google Gemini. The system prompt requires a medical disclaimer, encourages emergency escalation, forbids definitive diagnoses and prescriptions, and tells the model not to replace a licensed clinician. Output can still be incomplete or wrong.

## Tech stack

**Frontend:** React 19, Vite, Tailwind CSS 4, React Router 7, TanStack Query, Zustand, React Hook Form, Zod, Framer Motion

**Backend:** Node.js, Express 5, MongoDB with Mongoose, JWT access tokens, rotating refresh tokens, Socket.IO, Joi, Winston, Jest and Supertest

**Integrations:** Google Gemini, Cloudinary, SMTP, Sentry (optional)

## Repository structure

```text
.
├── backend/
│   ├── src/
│   │   ├── config/          # Database, environment, logging
│   │   ├── controllers/     # HTTP handlers
│   │   ├── middleware/      # Auth, validation, errors, rate limits
│   │   ├── models/          # Mongoose schemas
│   │   ├── repositories/    # Data access
│   │   ├── routes/          # API routes and OpenAPI docs
│   │   ├── services/        # Business logic
│   │   ├── validators/      # Joi schemas
│   │   └── utils/           # Shared helpers
│   └── tests/
└── client/
    ├── src/
    │   ├── api/             # Axios client and endpoints
    │   ├── components/      # UI and layout components
    │   ├── hooks/           # Query, auth, socket hooks
    │   ├── pages/           # Public, patient, doctor, admin pages
    │   ├── routes/          # Route definitions and guards
    │   ├── services/        # API service modules
    │   └── store/           # Zustand stores
    └── tests/
```

## Local development

### Prerequisites

- Node.js 20+
- MongoDB (local or Atlas)

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Set MONGODB_URI, JWT_SECRET, and REFRESH_TOKEN_SECRET
npm run dev
```

The API runs on `http://localhost:5000` by default. Optional integrations (Gemini, Cloudinary, SMTP, Sentry) are disabled when their environment variables are blank.

### Frontend

```bash
cd client
npm install
npm run dev
```

The Vite app runs on `http://localhost:5173` and calls `VITE_API_URL`, which defaults to `http://localhost:5000/api`.

## Tests and quality

```bash
# Backend
cd backend
npm test

# Frontend
cd client
npm run lint
npm test
npm run build
```

The backend suite covers authentication, appointment flows, validators, controllers, and services. The frontend suite covers stores, shared components, and utilities. The CI workflow runs lint, tests, and a production build.

## Security and compliance

Implemented controls include:

- bcrypt password hashing
- Short-lived access tokens kept in memory
- Refresh tokens hashed in MongoDB, delivered in httpOnly cookies, rotated on use, and revoked on reuse
- Role checks on API routes and protected client routes
- Dedicated rate limits for sensitive auth and AI routes
- Request correlation IDs and structured error responses
- Audit logging for security-relevant actions

**Not claimed:** MediSync AI has not completed a HIPAA certification or a SOC 2 audit, and no business associate agreements are in place with its providers. The controls above are engineering measures, not compliance certifications. Do not use this deployment for protected health information.

## Data and privacy

Account data is stored in MongoDB, uploaded files in Cloudinary, and AI prompts are processed by Google's Gemini API. The privacy policy in the app describes collection, processors, retention, and deletion.

## License

No license file is included. The source is publicly available for review; it is not offered under an open-source license.
