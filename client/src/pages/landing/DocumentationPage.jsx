import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BookOpen,
  BrainCircuit,
  ChevronRight,
  Code2,
  HelpCircle,
  Rocket,
  Search,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Users,
  X,
} from "lucide-react";

import Badge from "@/components/ui/Badge";
import GitHubIcon from "@/components/common/GitHubIcon";
import { SITE } from "@/config/site";

const fadeInUp = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};

const sections = [
  {
    id: "getting-started",
    icon: Rocket,
    title: "Getting started",
    summary:
      "Create an account, choose a role, and get to the right workspace.",
    topics: [
      {
        title: "Create an account",
        content:
          "Register with a name, email, and password, then choose Patient or Doctor. Email verification is required before sign-in.",
      },
      {
        title: "Doctor accounts need approval",
        content:
          "A doctor account is created with an empty clinical profile and is not visible in patient search until an administrator approves it. Complete your specialization, hospital, experience, and availability first.",
      },
      {
        title: "Find your workspace",
        content:
          "Patients land on /patient/dashboard, doctors on /doctor/dashboard, and administrators on /admin/dashboard. Each area has its own navigation and permissions.",
      },
      {
        title: "Notifications",
        content:
          "Appointment confirmations, cancellations, and other updates appear in the notification menu. The unread count is scoped to your account and refreshes with your session.",
      },
    ],
  },
  {
    id: "patient-guide",
    icon: UserRound,
    title: "Patient guide",
    summary:
      "Book appointments, keep records together, and understand what the AI can do.",
    topics: [
      {
        title: "Book an appointment",
        content:
          "Open Appointments → Book New, choose a doctor, pick a date and time, and describe the reason for the visit. New bookings start as pending until the doctor confirms them.",
      },
      {
        title: "Reports and prescriptions",
        content:
          "Upload reports as PDF or images from Medical Records. Doctors can attach prescriptions to a visit; both appear in your patient dashboard and detail pages.",
      },
      {
        title: "AI tools",
        content:
          "Symptom Checker, Medicine Info, Health Tips, Health Score, and Report Summary are educational tools. They can explain general information but cannot diagnose you or prescribe treatment.",
      },
      {
        title: "Profile and account",
        content:
          "Keep your profile, emergency contact, and medical details current. Account deletion is available in settings and removes your account data according to the privacy policy.",
      },
    ],
  },
  {
    id: "doctor-guide",
    icon: Stethoscope,
    title: "Doctor guide",
    summary:
      "Run the day: appointments, patient context, prescriptions, and reports.",
    topics: [
      {
        title: "Set up your profile",
        content:
          "Add specialization, qualification, experience, consultation fee, hospital, and availability. Patients cannot book you until an admin approves the account.",
      },
      {
        title: "Appointment queue",
        content:
          "Today's appointments appear on your dashboard. Open a visit to confirm, complete, cancel, or reschedule it, and add consultation notes where appropriate.",
      },
      {
        title: "Patient context",
        content:
          "The patient detail view brings together profile information, appointment history, reports, and prescriptions so you can prepare before the visit.",
      },
      {
        title: "Prescriptions and templates",
        content:
          "Create a prescription from a visit and save reusable templates for common instructions. Each prescription stays tied to the visit and is visible in the patient's record.",
      },
      {
        title: "AI report analysis",
        content:
          "Request a plain-language summary or a health-score estimate for a report. Treat the output as a draft for discussion, not a clinical finding.",
      },
    ],
  },
  {
    id: "admin-guide",
    icon: Users,
    title: "Admin guide",
    summary:
      "Approve doctors, monitor activity, and keep the platform running smoothly.",
    topics: [
      {
        title: "Doctor approvals",
        content:
          "Pending doctor accounts appear under Admin → Doctors. Review the profile before approving or rejecting; only approved doctors are listed to patients.",
      },
      {
        title: "Platform monitoring",
        content:
          "The admin dashboard and analytics pages show appointment, user, report, and prescription counts. These are real database counts, not placeholder metrics.",
      },
      {
        title: "Audit logs",
        content:
          "Security-relevant actions are recorded with actor, action, resource, timestamp, and request ID. Use the audit log page to trace changes.",
      },
      {
        title: "System settings",
        content:
          "The settings page exposes platform configuration state. Changing critical settings is restricted to administrators.",
      },
    ],
  },
  {
    id: "ai-safety",
    icon: BrainCircuit,
    title: "AI safety",
    summary:
      "What the assistant is allowed to do, and the guardrails around it.",
    topics: [
      {
        title: "How it works",
        content:
          "The server sends your prompt to Google Gemini with a central medical-information prompt. Prompts live in one reviewable file rather than being scattered through controllers.",
      },
      {
        title: "Required guardrails",
        content:
          "The prompt requires a medical disclaimer, emergency escalation, general rather than definitive answers, and no prescriptions. It is instructed not to replace a licensed clinician.",
      },
      {
        title: "Known limitations",
        content:
          "AI output can be incomplete, outdated, or wrong. It cannot examine you, access your full record unless provided, or handle an emergency. Call local emergency services for urgent symptoms.",
      },
      {
        title: "Data handling",
        content:
          "Prompts are processed by a third-party AI provider. Do not include names, contact details, record numbers, or other identifiers in a prompt.",
      },
    ],
  },
  {
    id: "security",
    icon: ShieldCheck,
    title: "Security and privacy",
    summary:
      "How authentication, authorization, audit logging, and data handling work.",
    topics: [
      {
        title: "Authentication",
        content:
          "Passwords are hashed with bcrypt. Access tokens are short-lived and kept in memory; refresh tokens are hashed in MongoDB, sent in httpOnly cookies, rotated on use, and revoked when reuse is detected.",
      },
      {
        title: "Access control",
        content:
          "API routes require authentication and role checks, and the client uses protected routes for each workspace. Server-side checks remain the source of truth.",
      },
      {
        title: "Operational controls",
        content:
          "Sensitive endpoints have dedicated rate limits, responses use structured error codes, requests carry correlation IDs, and security-relevant actions are audited.",
      },
      {
        title: "Certification status",
        content:
          "MediSync AI has not completed a HIPAA certification or a SOC 2 audit, and no business associate agreements are in place. The controls above are engineering measures, not compliance certifications.",
      },
    ],
  },
  {
    id: "local-setup",
    icon: Code2,
    title: "Run it locally",
    summary:
      "The short version of the setup; the repository has the full instructions.",
    topics: [
      {
        title: "Backend",
        content:
          "From the repository root: cd backend, npm install, copy .env.example to .env, set MONGODB_URI and JWT secrets, then npm run dev. The API starts on port 5000 by default.",
      },
      {
        title: "Frontend",
        content:
          "In a second terminal: cd client, npm install, npm run dev. The Vite app starts on port 5173 and proxies to VITE_API_URL, which defaults to http://localhost:5000/api.",
      },
      {
        title: "Tests",
        content:
          "Run npm test in backend for the Jest/Supertest suite and npm test in client for the Vitest suite. The GitHub Actions workflow runs lint, tests, and the production build.",
      },
      {
        title: "Repository",
        content:
          "The README covers environment variables, MongoDB, optional Cloudinary/SMTP/Gemini setup, and known limitations. Open an issue for setup problems.",
      },
    ],
  },
];

const DocumentationPage = () => {
  const [query, setQuery] = useState("");

  const normalizedQuery = query.trim().toLowerCase();

  const filteredSections = useMemo(() => {
    if (!normalizedQuery) return sections;

    return sections
      .map((section) => {
        const sectionMatches = `${section.title} ${section.summary}`
          .toLowerCase()
          .includes(normalizedQuery);

        const matchingTopics = section.topics.filter((topic) =>
          `${topic.title} ${topic.content}`
            .toLowerCase()
            .includes(normalizedQuery)
        );

        return {
          ...section,
          topics: sectionMatches ? section.topics : matchingTopics,
        };
      })
      .filter((section) => section.topics.length > 0);
  }, [normalizedQuery]);

  const resultCount = filteredSections.reduce(
    (total, section) => total + section.topics.length,
    0
  );

  return (
    <main className="overflow-x-hidden">
      {/* Hero */}
      <section className="border-b border-[var(--border)] bg-[var(--card)]">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-16 sm:px-6 sm:pt-20 lg:px-8">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            className="max-w-3xl"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--primary-border)] bg-[var(--primary-light)] text-[var(--primary)]">
              <BookOpen size={21} />
            </div>
            <h1 className="mt-5 text-3xl font-bold tracking-[-0.03em] sm:text-4xl lg:text-5xl">
              Documentation
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              How MediSync AI works for each role, what the AI is allowed to
              do, how security is implemented, and how to run the project
              locally.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[var(--muted-foreground)]">
              <Badge variant="secondary" size="sm">Updated December 2026</Badge>
              <a
                href={SITE.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-[var(--primary)] underline-offset-4 hover:underline"
              >
                <GitHubIcon size={13} />
                Source repository
              </a>
            </div>
          </motion.div>

          {/* Search */}
          <div className="mt-8 max-w-xl">
            <label htmlFor="docs-search" className="sr-only">
              Search documentation
            </label>
            <div className="relative">
              <Search
                size={16}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
              />
              <input
                id="docs-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search setup, AI safety, appointments..."
                className="h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--background)] pl-11 pr-11 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20 [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
                >
                  <X size={14} />
                </button>
              )}
            </div>
            {normalizedQuery && (
              <p className="mt-2 text-xs text-[var(--muted-foreground)]" aria-live="polite">
                {resultCount === 0
                  ? "No matching topics."
                  : `${resultCount} matching topic${resultCount === 1 ? "" : "s"}.`}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Breadcrumb */}
      <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
          <Link to="/" className="transition-colors hover:text-[var(--primary)]">
            Home
          </Link>
          <ChevronRight size={10} />
          <span className="text-[var(--foreground)]">Documentation</span>
        </nav>
      </div>

      {/* Content */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex gap-10 lg:gap-16">
            {/* Sidebar */}
            <aside className="hidden w-52 shrink-0 lg:block">
              <nav aria-label="Documentation sections" className="sticky top-24 space-y-1">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--muted-foreground)]">
                  On this page
                </p>
                {sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="block rounded-lg px-3 py-2 text-sm text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
                  >
                    {section.title}
                  </a>
                ))}
                <div className="pt-4">
                  <Link
                    to="/support"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[var(--primary)] transition-colors hover:bg-[var(--primary-light)]"
                  >
                    <HelpCircle size={14} />
                    Need help?
                  </Link>
                </div>
              </nav>
            </aside>

            {/* Main */}
            <div className="min-w-0 flex-1">
              {filteredSections.length === 0 ? (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-10 text-center">
                  <Search size={26} className="mx-auto text-[var(--muted-foreground)]" />
                  <h2 className="mt-4 text-lg font-semibold text-[var(--foreground)]">
                    No results for “{query}”
                  </h2>
                  <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                    Try a broader term such as “appointment”, “AI”, “security”,
                    or “setup”.
                  </p>
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="mt-5 rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)]"
                  >
                    Clear search
                  </button>
                </div>
              ) : (
                <div className="space-y-14">
                  {filteredSections.map((section, sectionIndex) => {
                    const Icon = section.icon;
                    return (
                      <motion.section
                        key={section.id}
                        id={section.id}
                        initial={
                          sectionIndex === 0
                            ? { opacity: 0, y: 16 }
                            : undefined
                        }
                        animate={
                          sectionIndex === 0
                            ? { opacity: 1, y: 0 }
                            : undefined
                        }
                        className="scroll-mt-24"
                      >
                        <div className="flex items-start gap-4">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--secondary)] text-[var(--primary)]">
                            <Icon size={18} />
                          </div>
                          <div>
                            <h2 className="text-2xl font-bold tracking-[-0.02em] text-[var(--foreground)]">
                              {section.title}
                            </h2>
                            <p className="mt-1 text-sm leading-relaxed text-[var(--muted-foreground)]">
                              {section.summary}
                            </p>
                          </div>
                        </div>

                        <div className="mt-6 grid gap-4 sm:grid-cols-2">
                          {section.topics.map((topic) => (
                            <article
                              key={topic.title}
                              className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5"
                            >
                              <h3 className="text-sm font-semibold text-[var(--foreground)]">
                                {topic.title}
                              </h3>
                              <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
                                {topic.content}
                              </p>
                            </article>
                          ))}
                        </div>
                      </motion.section>
                    );
                  })}
                </div>
              )}

              {/* Support note */}
              <div className="mt-16 flex flex-col gap-4 rounded-2xl border border-[var(--primary-border)] bg-[var(--primary-light)] p-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-semibold text-[var(--foreground)]">
                    Still stuck?
                  </h2>
                  <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                    Open an issue with the setup step that failed, or read the
                    support page for common answers.
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-3">
                  <a
                    href={SITE.issuesUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)]"
                  >
                    <GitHubIcon size={15} />
                    Open an issue
                  </a>
                  <Link
                    to="/support"
                    className="inline-flex h-10 items-center rounded-lg border border-[var(--border-strong)] bg-[var(--card)] px-4 text-sm font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
                  >
                    Support
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default DocumentationPage;
