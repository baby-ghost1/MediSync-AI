import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ChevronRight,
  Cookie,
  Database,
  FileCheck,
  Lock,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";

import Badge from "@/components/ui/Badge";
import GitHubIcon from "@/components/common/GitHubIcon";
import { SITE } from "@/config/site";

const fadeInUp = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};

const sections = [
  {
    icon: AlertTriangle,
    title: "This is a demo, not a health service",
    content:
      "MediSync AI is a demonstration and portfolio project. It is not a covered entity, a healthcare provider, or a HIPAA-compliant system, and no business associate agreements are in place with its providers. Do not enter real medical records, prescriptions, or other protected health information. If you are in an emergency, contact local emergency services.",
  },
  {
    icon: Database,
    title: "Data we collect",
    content:
      "We collect the account details you provide (name, email, password hash, role), profile information you choose to add (date of birth, gender, blood group, height, weight, allergies, conditions, emergency contact), appointment and prescription records, files you upload, and the content of prompts sent to the AI tools. The server also records technical data such as IP address, request IDs, timestamps, browser information, and error logs for security and debugging.",
  },
  {
    icon: FileCheck,
    title: "How data is used",
    content:
      "Data is used to operate the demo: authenticate accounts, show the correct role workspace, manage appointments and records, generate AI responses you request, send in-app notifications, investigate errors, and protect the service from abuse. We do not sell personal information or use it for advertising.",
  },
  {
    icon: Cookie,
    title: "Cookies and local storage",
    content:
      "A httpOnly refresh-token cookie keeps you signed in; it cannot be read by client JavaScript. A small user-profile snapshot is cached in local storage so the interface can paint quickly, and the access token is held only in memory. The app does not include advertising or third-party analytics trackers. Optional error monitoring (Sentry) may be enabled by the deployment operator.",
  },
  {
    icon: Users,
    title: "Third-party processors",
    content:
      "Depending on configuration, data may be processed by MongoDB (database hosting), Cloudinary (file uploads), Google Gemini (AI prompts), Render or Vercel (hosting), an SMTP provider (transactional email), and Sentry (error monitoring). These providers process data under their own terms. AI prompts leave this application and may be processed outside your country.",
  },
  {
    icon: Lock,
    title: "Security measures",
    content:
      "Passwords are hashed with bcrypt. Access tokens are short-lived and kept in memory; refresh tokens are hashed in the database, delivered in httpOnly cookies, rotated, and revoked when reuse is detected. API routes use role checks, sensitive endpoints have rate limits, and security-relevant actions are audited. Traffic is served over HTTPS in production. This project has not undergone a third-party security audit, so these measures are not a guarantee.",
  },
  {
    icon: Trash2,
    title: "Retention and deletion",
    content:
      "Account and profile data remain until you delete your account or the demo operator removes it. Deleting your account revokes sessions and removes the account record; related records and backups may persist for a limited period before being purged. Uploaded files are removed from Cloudinary when their owning records are deleted, where the integration is configured.",
  },
  {
    icon: ShieldCheck,
    title: "Your choices",
    content:
      "You can update your profile, change your password, and delete your account from settings. You can ask questions or request deletion help through the public issue tracker. Because this is a demo without a legal entity or data protection officer, requests are handled on a best-effort basis.",
  },
  {
    icon: Users,
    title: "Children",
    content:
      "The demo is not directed at children under 18, and we do not knowingly collect their personal information. Do not create accounts for minors.",
  },
  {
    icon: FileCheck,
    title: "Changes and contact",
    content:
      "This policy may change as the project develops; the updated date at the top will change with it. For privacy questions, open a minimal issue in the public repository. Do not include personal or medical information in a public issue.",
  },
];

const PrivacyPolicyPage = () => {
  return (
    <main className="overflow-x-hidden">
      {/* Hero */}
      <section className="border-b border-[var(--border)] bg-[var(--card)]">
        <div className="mx-auto max-w-4xl px-4 pb-10 pt-16 sm:px-6 sm:pt-20 lg:px-8">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="max-w-3xl"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--primary-border)] bg-[var(--primary-light)] text-[var(--primary)]">
              <ShieldCheck size={21} />
            </div>
            <h1 className="mt-5 text-3xl font-bold tracking-[-0.03em] sm:text-4xl lg:text-5xl">
              Privacy Policy
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              What this demo stores, where it goes, and the limits you should
              know before using it.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[var(--muted-foreground)]">
              <Badge variant="secondary" size="sm">Updated December 13, 2026</Badge>
              <Link to="/terms" className="font-medium text-[var(--primary)] underline-offset-4 hover:underline">
                Terms of use
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Breadcrumb */}
      <div className="mx-auto max-w-4xl px-4 pt-5 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
          <Link to="/" className="transition-colors hover:text-[var(--primary)]">
            Home
          </Link>
          <ChevronRight size={10} />
          <span className="text-[var(--foreground)]">Privacy Policy</span>
        </nav>
      </div>

      {/* Content */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-start gap-3 rounded-xl border border-[var(--warning-border)] bg-[var(--warning-light)] p-4">
            <AlertTriangle size={17} className="mt-0.5 shrink-0 text-[var(--warning)]" />
            <p className="text-sm leading-relaxed text-[var(--warning)]">
              <span className="font-semibold">Do not upload real medical data.</span>{" "}
              This deployment exists to demonstrate the product and is not
              built or contracted for protected health information.
            </p>
          </div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.05 } } }}
            className="space-y-4"
          >
            {sections.map((section) => {
              const Icon = section.icon;
              return (
                <motion.article
                  key={section.title}
                  variants={fadeUp}
                  className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--primary-light)] text-[var(--primary)]">
                      <Icon size={17} />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-[var(--foreground)]">
                        {section.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
                        {section.content}
                      </p>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>

          {/* Contact */}
          <div className="mt-8 rounded-xl border border-[var(--primary-border)] bg-[var(--primary-light)] p-6">
            <h2 className="text-base font-semibold text-[var(--foreground)]">
              Privacy questions
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Open a minimal issue in the public repository. For anything
              sensitive, ask for a private channel first and do not post the
              details publicly.
            </p>
            <a
              href={SITE.issuesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)]"
            >
              <GitHubIcon size={15} />
              Open GitHub issues
            </a>
          </div>
        </div>
      </section>
    </main>
  );
};

const fadeUp = fadeInUp;

export default PrivacyPolicyPage;
