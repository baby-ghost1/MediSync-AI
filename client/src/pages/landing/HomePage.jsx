import { useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  BrainCircuit,
  CalendarCheck2,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Database,
  Gauge,
  HeartPulse,
  KeyRound,
  ScrollText,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Users,
} from "lucide-react";

import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import GitHubIcon from "@/components/common/GitHubIcon";
import { SITE } from "@/config/site";

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

const stagger = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
};

const roles = [
  {
    icon: UserRound,
    label: "Patients",
    title: "Your care, in one timeline",
    description:
      "Book visits, keep reports and prescriptions together, and ask the assistant general health questions.",
    points: [
      "Find doctors and book available slots",
      "Store reports, prescriptions, and medical history",
      "Use AI tools for educational guidance",
    ],
    to: "/register",
    action: "Create a patient account",
  },
  {
    icon: Stethoscope,
    label: "Doctors",
    title: "A clearer clinic day",
    description:
      "See today's patients, review records, write prescriptions, and request an AI summary of a report.",
    points: [
      "Manage your appointment queue",
      "Review patient history before a visit",
      "Create prescriptions and report summaries",
    ],
    to: "/register",
    action: "Create a doctor account",
  },
  {
    icon: Users,
    label: "Administrators",
    title: "Platform oversight",
    description:
      "Manage users and doctor approvals, monitor activity, and review the audit trail from one console.",
    points: [
      "Approve or reject doctor accounts",
      "Monitor appointments, reports, and analytics",
      "Inspect audit logs and system settings",
    ],
    to: "/admin/login",
    action: "Open admin sign-in",
  },
];

const engineering = [
  {
    icon: ShieldCheck,
    title: "Role-based access",
    description:
      "Patient, doctor, and admin workspaces are separated by protected routes and role checks on the API.",
  },
  {
    icon: KeyRound,
    title: "Refresh-token rotation",
    description:
      "Refresh tokens are hashed in the database, delivered in httpOnly cookies, and revoked on reuse.",
  },
  {
    icon: Gauge,
    title: "Rate-limited endpoints",
    description:
      "Sensitive auth and AI routes have their own limits instead of relying on one global rule.",
  },
  {
    icon: ScrollText,
    title: "Audit trail",
    description:
      "Security-relevant actions are recorded with request IDs so activity can be traced.",
  },
  {
    icon: Database,
    title: "Typed data models",
    description:
      "MongoDB models and compound indexes back appointments, reports, prescriptions, and notifications.",
  },
  {
    icon: ClipboardList,
    title: "Tested flows",
    description:
      "Automated API and UI tests cover authentication, appointment flows, validators, and core components.",
  },
];

const faqs = [
  {
    question: "What is MediSync AI?",
    answer:
      "A role-based healthcare workspace for patients, doctors, and administrators. Patients book appointments and keep their records together; doctors manage their day and review patient context; administrators handle oversight and approvals.",
  },
  {
    question: "Does the AI replace a doctor?",
    answer:
      "No. It explains health information in plain language and summarizes reports. It is designed not to give definitive diagnoses or prescribe medication, and every clinical decision stays with a qualified professional.",
  },
  {
    question: "How does the AI assistant work?",
    answer:
      "It uses Google Gemini with a medical-information prompt that requires a disclaimer, encourages emergency escalation, and forbids definitive diagnoses or prescriptions. Responses can be incomplete or wrong; a clinician should make every medical decision.",
  },
  {
    question: "Where is my data stored?",
    answer:
      "Account details are stored in MongoDB, uploaded files in Cloudinary, and prompts are processed by Google's Gemini API. Role checks, rate limits, and audit logging limit who can reach what. You can delete your account from settings; the privacy policy has the full detail.",
  },
  {
    question: "Can I inspect the implementation?",
    answer:
      "Yes. The source code, setup instructions, and known limitations are public on GitHub. See the repository linked in the header, footer, and documentation.",
  },
];

const HomePage = () => {
  useEffect(() => {
    document.title = "MediSync AI - Appointments, records, and care in one workspace";
  }, []);

  return (
    <main className="overflow-x-hidden">
      {/* HERO */}
      <section className="relative border-b border-[var(--border)]">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div
            className="absolute inset-0 opacity-[0.05]"
            style={{
              backgroundImage:
                "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
              maskImage:
                "radial-gradient(ellipse 70% 60% at 50% 20%, #000 40%, transparent 100%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 70% 60% at 50% 20%, #000 40%, transparent 100%)",
            }}
          />
        </div>

        <div className="mx-auto grid w-full max-w-7xl gap-14 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:px-8 lg:py-24">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
          >
            <motion.div variants={fadeInUp}>
              <Badge variant="primary" size="md">
                <HeartPulse size={12} className="mr-1.5" />
                Built for patients, doctors, and admins
              </Badge>
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              className="mt-6 max-w-2xl text-4xl font-bold leading-[1.06] tracking-[-0.035em] sm:text-5xl lg:text-[3.75rem]"
            >
              Care, records, and appointments in{" "}
              <span className="gradient-text">one workspace.</span>
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              className="mt-6 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg"
            >
              MediSync AI gives each person the view they need: patients
              book and keep their records, doctors manage their day, and
              administrators keep the platform in order.
            </motion.p>

            <motion.div
              variants={fadeInUp}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <Link to="/register">
                <Button size="lg" variant="primary" rightIcon={<ArrowRight size={16} />}>
                  Create an account
                </Button>
              </Link>
              <Link to="/documentation">
                <Button size="lg" variant="secondary" leftIcon={<BookOpen size={16} />}>
                  Read the documentation
                </Button>
              </Link>
            </motion.div>

            <motion.div
              variants={fadeInUp}
              className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--muted-foreground)]"
            >
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-[var(--success)]" />
                Role-based access
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BrainCircuit size={14} className="text-[var(--primary)]" />
                AI with medical guardrails
              </span>
              <a
                href={SITE.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-[var(--primary)] underline-offset-4 hover:underline"
              >
                <GitHubIcon size={14} />
                View source
              </a>
            </motion.div>
          </motion.div>

          {/* Product preview */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-full max-w-xl lg:mx-0"
            aria-label="Patient workspace preview"
          >
            <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-[var(--primary-light)]" />

            <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-lg)]">
              {/* Browser chrome */}
              <div className="flex items-center gap-2 border-b border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-strong)]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-strong)]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-strong)]" />
                <div className="ml-2 flex-1 truncate rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-1 text-[10px] text-[var(--muted-foreground)]">
                  app-medisync.vercel.app/patient
                </div>
              </div>

              <div className="space-y-4 bg-[var(--background)] p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--muted-foreground)]">
                      Patient overview
                    </p>
                    <p className="mt-1 text-lg font-semibold text-[var(--foreground)]">
                      Good morning, Aarav
                    </p>
                  </div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-[11px] font-semibold text-[var(--primary)]">
                    AS
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: "Upcoming", value: "2" },
                    { label: "Reports", value: "4" },
                    { label: "Unread", value: "1" },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2.5"
                    >
                      <p className="text-lg font-semibold tabular-nums text-[var(--foreground)]">
                        {item.value}
                      </p>
                      <p className="text-[10px] text-[var(--muted-foreground)]">{item.label}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary-light)] text-[var(--primary)]">
                        <CalendarCheck2 size={15} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[var(--foreground)]">
                          Cardiology follow-up
                        </p>
                        <p className="text-[10px] text-[var(--muted-foreground)]">
                          Dr. Meera Shah · Today, 10:30
                        </p>
                      </div>
                    </div>
                    <Badge variant="success" size="xs">Confirmed</Badge>
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--primary-border)] bg-[var(--primary-light)] p-4">
                  <div className="flex items-start gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--card)] text-[var(--primary)]">
                      <Bot size={15} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[var(--foreground)]">
                        AI health assistant
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                        Your lipid panel summary is ready. Ask about any term
                        you don't recognise before your visit.
                      </p>
                      <p className="mt-2 text-[9px] font-medium uppercase tracking-[0.12em] text-[var(--primary)]">
                        Educational information only
                      </p>
                    </div>
                  </div>
                </div>

                <p className="text-center text-[10px] text-[var(--muted-foreground)]">
                  Visits, records, and AI-assisted context in one patient view.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* STACK / HONEST SIGNAL STRIP */}
      <section className="border-b border-[var(--border)] bg-[var(--card)]">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--muted-foreground)]">
            Built with
          </p>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-2 text-sm font-medium text-[var(--text-secondary)]">
            <span>React 19</span>
            <span>Node.js</span>
            <span>MongoDB</span>
            <span>Google Gemini</span>
            <span>Tailwind CSS</span>
          </div>
          <a
            href={SITE.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)] underline-offset-4 hover:underline"
          >
            Source on GitHub
            <ArrowUpRight size={14} />
          </a>
        </div>
      </section>

      {/* ROLES / PRODUCT */}
      <section id="product" className="scroll-mt-24 py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
            className="max-w-2xl"
          >
            <motion.div variants={fadeInUp}>
              <Badge variant="primary" size="md">Product</Badge>
            </motion.div>
            <motion.h2
              variants={fadeInUp}
              className="mt-5 text-3xl font-bold tracking-[-0.03em] sm:text-4xl"
            >
              One system. Three clear workspaces.
            </motion.h2>
            <motion.p
              variants={fadeInUp}
              className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base"
            >
              Everyone sees the same source of truth, without seeing each
              other's jobs. Each workspace has its own navigation, permissions,
              and actions.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
            className="mt-12 grid gap-5 md:grid-cols-3"
          >
            {roles.map((role) => {
              const Icon = role.icon;
              return (
                <motion.article
                  key={role.label}
                  variants={fadeInUp}
                  className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-[var(--shadow-card)]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--primary-border)] bg-[var(--primary-light)] text-[var(--primary)]">
                      <Icon size={20} />
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--muted-foreground)]">
                      {role.label}
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-semibold text-[var(--foreground)]">
                    {role.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
                    {role.description}
                  </p>

                  <ul className="mt-5 space-y-2.5">
                    {role.points.map((point) => (
                      <li key={point} className="flex items-start gap-2 text-sm text-[var(--text-secondary)]">
                        <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[var(--success)]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    to={role.to}
                    className="mt-6 inline-flex items-center gap-1.5 border-t border-[var(--border)] pt-4 text-sm font-semibold text-[var(--primary)] transition-colors hover:text-[var(--primary-hover)]"
                  >
                    {role.action}
                    <ArrowRight size={14} />
                  </Link>
                </motion.article>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* AI SAFETY */}
      <section id="ai-safety" className="scroll-mt-24 border-y border-[var(--border)] bg-[var(--card)] py-20 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
          >
            <motion.div variants={fadeInUp}>
              <Badge variant="warning" size="md">
                <BrainCircuit size={12} className="mr-1.5" />
                AI with boundaries
              </Badge>
            </motion.div>
            <motion.h2
              variants={fadeInUp}
              className="mt-5 text-3xl font-bold tracking-[-0.03em] sm:text-4xl"
            >
              It assists. It doesn't diagnose.
            </motion.h2>
            <motion.p
              variants={fadeInUp}
              className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base"
            >
              The assistant is useful for understanding health information,
              preparing questions for a clinician, and making dense reports
              easier to read. It is deliberately not allowed to play doctor.
            </motion.p>

            <motion.div variants={fadeInUp} className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[var(--success-border)] bg-[var(--success-light)] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--success)]">
                  What it can do
                </p>
                <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
                  <li>Explain terms in plain language</li>
                  <li>Summarise report findings</li>
                  <li>Give general medicine information</li>
                  <li>Encourage timely professional care</li>
                </ul>
              </div>
              <div className="rounded-xl border border-[var(--danger-border)] bg-[var(--danger-light)] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--danger)]">
                  What it won't do
                </p>
                <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
                  <li>Give a definitive diagnosis</li>
                  <li>Prescribe medication</li>
                  <li>Replace a clinician's judgement</li>
                  <li>Handle an emergency</li>
                </ul>
              </div>
            </motion.div>

            <motion.div variants={fadeInUp} className="mt-6">
              <Link
                to="/documentation#ai-safety"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)] underline-offset-4 hover:underline"
              >
                How the AI guardrails work
                <ArrowRight size={14} />
              </Link>
            </motion.div>
          </motion.div>

          {/* Example AI response */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mx-auto w-full max-w-lg"
          >
            <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--background)] shadow-[var(--shadow-md)]">
              <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--card)] px-5 py-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)]">
                    <Bot size={14} />
                  </div>
                  <span className="text-xs font-semibold text-[var(--foreground)]">
                    Health assistant
                  </span>
                </div>
                <Badge variant="secondary" size="xs">Example</Badge>
              </div>

              <div className="space-y-4 p-5">
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-[var(--primary)] px-4 py-3 text-sm text-[var(--primary-foreground)]">
                  What does a high LDL result mean?
                </div>
                <div className="max-w-[92%] rounded-2xl rounded-bl-md border border-[var(--border)] bg-[var(--card)] px-4 py-3">
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    LDL is one type of cholesterol. A higher result can be
                    associated with cardiovascular risk, but it is read
                    alongside your history, other lipids, and risk factors.
                    Your clinician can tell you what it means for you.
                  </p>
                  <div className="mt-3 flex items-start gap-2 rounded-lg border border-[var(--warning-border)] bg-[var(--warning-light)] p-2.5">
                    <AlertTriangle size={13} className="mt-0.5 shrink-0 text-[var(--warning)]" />
                    <p className="text-[10px] leading-relaxed text-[var(--warning)]">
                      Educational information only. Not medical advice,
                      diagnosis, or treatment.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-[var(--muted-foreground)]">
              Every AI response carries a medical disclaimer. Output can be incomplete or wrong.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ENGINEERING */}
      <section id="engineering" className="scroll-mt-24 py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
            className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
          >
            <div className="max-w-2xl">
              <motion.div variants={fadeInUp}>
                <Badge variant="info" size="md">Engineering</Badge>
              </motion.div>
              <motion.h2
                variants={fadeInUp}
                className="mt-5 text-3xl font-bold tracking-[-0.03em] sm:text-4xl"
              >
                Built to be inspected.
              </motion.h2>
              <motion.p
                variants={fadeInUp}
                className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base"
              >
                Role checks, token rotation, rate limits, and an audit trail -
                implemented in code, not just claimed on a landing page. The
                repository is public if you want to verify any of it.
              </motion.p>
            </div>
            <motion.div variants={fadeInUp}>
              <a
                href={SITE.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--card)] px-4 py-2.5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
              >
                <GitHubIcon size={16} />
                Browse the repository
              </a>
            </motion.div>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
            className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {engineering.map((item) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  variants={fadeInUp}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--secondary)] text-[var(--primary)]">
                    <Icon size={17} />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-[var(--foreground)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-8 flex flex-col gap-3 rounded-2xl border border-[var(--primary-border)] bg-[var(--primary-light)] p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3 sm:items-center">
              <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[var(--primary)] sm:mt-0" />
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                <span className="font-semibold text-[var(--foreground)]">
                  Security architecture, documented.
                </span>{" "}
                Read exactly how authentication, access control, and audit
                logging are implemented.
              </p>
            </div>
            <Link
              to="/documentation#security"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[var(--primary)] underline-offset-4 hover:underline"
            >
              Read the security notes
              <ArrowRight size={14} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-24 border-t border-[var(--border)] bg-[var(--card)] py-20 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
          >
            <Badge variant="secondary" size="md">FAQ</Badge>
            <h2 className="mt-5 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
              Straight answers.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-muted)]">
              How the product works, how the AI is bounded, and where your data
              goes. More detail lives in the documentation and privacy policy.
            </p>
            <div className="mt-6 flex flex-wrap gap-4 text-sm font-semibold">
              <Link to="/documentation" className="text-[var(--primary)] underline-offset-4 hover:underline">
                Documentation
              </Link>
              <Link to="/privacy-policy" className="text-[var(--primary)] underline-offset-4 hover:underline">
                Privacy policy
              </Link>
            </div>
          </motion.div>

          <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
            {faqs.map((faq) => (
              <details key={faq.question} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-semibold text-[var(--foreground)] [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <ChevronDown
                    size={16}
                    className="shrink-0 text-[var(--muted-foreground)] transition-transform duration-200 group-open:rotate-180"
                  />
                </summary>
                <p className="mt-3 max-w-2xl pr-8 text-sm leading-relaxed text-[var(--muted-foreground)]">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-20 lg:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-3xl border border-[var(--primary-border)] bg-[var(--primary-light)] px-6 py-12 text-center sm:px-12 lg:px-16">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--primary)] text-[var(--primary-foreground)]">
              <HeartPulse size={22} />
            </div>
            <h2 className="mt-5 text-2xl font-bold tracking-[-0.03em] sm:text-3xl">
              See how the whole workflow fits together.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Create an account, choose a role, and step into the patient,
              doctor, or administrator workspace.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link to="/register">
                <Button size="lg" variant="primary" rightIcon={<ArrowRight size={16} />}>
                  Get started
                </Button>
              </Link>
              <Link to="/documentation">
                <Button size="lg" variant="secondary" leftIcon={<BookOpen size={16} />}>
                  Read the docs
                </Button>
              </Link>
            </div>
            <p className="mt-5 text-xs text-[var(--text-muted)]">
              Already have an account?{" "}
              <Link to="/login" className="font-semibold text-[var(--primary)] underline-offset-4 hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* SEO meta */}
      <meta
        name="description"
        content="MediSync AI brings appointments, medical records, prescriptions, and AI-assisted health information into one role-based healthcare workspace."
      />
      <meta
        name="keywords"
        content="healthcare workspace, appointment booking, medical records, prescriptions, AI health assistant, patient portal, doctor workspace"
      />
    </main>
  );
};

export default HomePage;
