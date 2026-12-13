import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  HelpCircle,
  LifeBuoy,
  MessageSquare,
  Send,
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

const faqs = [
  {
    question: "How do I book an appointment?",
    answer:
      "Sign in as a patient, open Appointments → Book New, choose a doctor, date, and available time, then add a reason for the visit. New bookings start as pending until the doctor confirms them.",
  },
  {
    question: "Is my medical data secure?",
    answer:
      "The app implements hashed passwords, in-memory access tokens, httpOnly refresh cookies with rotation, role checks, rate limits, and audit logging. It has not completed a HIPAA certification or SOC 2 audit, and no business associate agreements are in place. See the privacy policy for the full data-handling picture.",
  },
  {
    question: "How accurate is the AI assistant?",
    answer:
      "It is not a validated medical product. It uses Google Gemini with a prompt that requires disclaimers and emergency escalation, but the output can still be incomplete or wrong. Use it for general education only, and let a clinician make medical decisions.",
  },
  {
    question: "Can I access my records anytime?",
    answer:
      "Records you upload are available in your patient workspace whenever the service is running. There is no uptime guarantee, so keep your own copy of anything important.",
  },
  {
    question: "How do I reset my password?",
    answer:
      "Use Forgot Password on the sign-in page. If SMTP is configured, a reset link is emailed; otherwise no email will be delivered and an administrator must reset the account.",
  },
  {
    question: "I found a security issue. Where should I report it?",
    answer:
      "Please do not post exploitable details publicly. Open a minimal GitHub issue asking for a private contact channel, or use GitHub's private vulnerability reporting if it is enabled on the repository.",
  },
  {
    question: "What should I do in a medical emergency?",
    answer:
      "Do not use MediSync AI. Call your local emergency number or go to the nearest emergency department immediately.",
  },
];

const SupportPage = () => {
  const [openFaq, setOpenFaq] = useState(null);
  const [form, setForm] = useState({
    title: "",
    details: "",
    expected: "",
    environment: "",
  });
  const [issueUrl, setIssueUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const issueBody = useMemo(
    () =>
      [
        "## What happened",
        form.details || "_Not provided_",
        "",
        "## What I expected",
        form.expected || "_Not provided_",
        "",
        "## Environment",
        form.environment || "_Not provided_",
        "",
        "---",
        "Submitted from the MediSync AI support page. I have not included personal or medical information.",
      ].join("\n"),
    [form]
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const params = new URLSearchParams({
      title: `[Support] ${form.title}`,
      body: issueBody,
      labels: "support",
    });

    const url = `${SITE.issuesUrl}/new?${params.toString()}`;
    setIssueUrl(url);
    setCopied(false);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(issueBody);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const resetForm = () => {
    setForm({ title: "", details: "", expected: "", environment: "" });
    setIssueUrl("");
    setCopied(false);
  };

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
              <LifeBuoy size={21} />
            </div>
            <h1 className="mt-5 text-3xl font-bold tracking-[-0.03em] sm:text-4xl lg:text-5xl">
              Support
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Support is community-based and best-effort. Start with the
              documentation; if that doesn't solve it, open a GitHub issue with
              enough detail to reproduce the problem.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[var(--muted-foreground)]">
              <Badge variant="info" size="sm">Community support</Badge>
              <span>GitHub issues · Best-effort response</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Breadcrumb */}
      <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
          <Link to="/" className="transition-colors hover:text-[var(--primary)]">
            Home
          </Link>
          <ChevronRight size={10} />
          <span className="text-[var(--foreground)]">Support</span>
        </nav>
      </div>

      {/* Help options */}
      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={fadeInUp}
            className="grid gap-4 md:grid-cols-3"
          >
            <Link
              to="/documentation"
              className="group rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 transition-colors hover:border-[var(--primary)]"
            >
              <BookOpen size={19} className="text-[var(--primary)]" />
              <h2 className="mt-4 text-sm font-semibold text-[var(--foreground)]">
                Read the documentation
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
                Role guides, AI limits, security notes, and local setup.
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)]">
                Open docs
                <ChevronRight size={12} className="transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>

            <a
              href={SITE.issuesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 transition-colors hover:border-[var(--primary)]"
            >
              <MessageSquare size={19} className="text-[var(--primary)]" />
              <h2 className="mt-4 text-sm font-semibold text-[var(--foreground)]">
                Browse GitHub issues
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
                See known problems and fixes before opening a new report.
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)]">
                View issues
                <ExternalLink size={12} />
              </span>
            </a>

            <a
              href={SITE.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 transition-colors hover:border-[var(--primary)]"
            >
              <GitHubIcon size={19} className="text-[var(--primary)]" />
              <h2 className="mt-4 text-sm font-semibold text-[var(--foreground)]">
                Inspect the source
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
                Read the implementation and the known limitations.
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)]">
                Repository
                <ExternalLink size={12} />
              </span>
            </a>
          </motion.div>
        </div>
      </section>

      {/* Form + FAQ */}
      <section className="pb-16 sm:pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
            {/* Contact / issue form */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              variants={fadeInUp}
            >
              <h2 className="text-xl font-bold text-[var(--foreground)]">
                Report a problem
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
                This form prepares a public GitHub issue. It needs a GitHub
                account to submit. Do not include names, contact details, or
                medical information.
              </p>

              {issueUrl ? (
                <div className="mt-6 rounded-2xl border border-[var(--success-border)] bg-[var(--success-light)] p-6">
                  <CheckCircle2 size={26} className="text-[var(--success)]" />
                  <h3 className="mt-3 text-base font-semibold text-[var(--foreground)]">
                    Your issue is ready
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
                    A GitHub tab should have opened. If your browser blocked it,
                    use the button below.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <a
                      href={issueUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)]"
                    >
                      <GitHubIcon size={15} />
                      Open GitHub issue
                    </a>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex h-10 items-center rounded-lg border border-[var(--border-strong)] bg-[var(--card)] px-4 text-sm font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
                    >
                      {copied ? "Copied" : "Copy description"}
                    </button>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="inline-flex h-10 items-center rounded-lg px-4 text-sm font-semibold text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
                    >
                      Start over
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div>
                    <label htmlFor="support-title" className="block text-sm font-medium text-[var(--foreground)]">
                      Short title
                    </label>
                    <input
                      id="support-title"
                      name="title"
                      type="text"
                      required
                      maxLength={90}
                      value={form.title}
                      onChange={handleChange}
                      placeholder="Appointment page stays on loading"
                      className="mt-1.5 h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--card)] px-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
                    />
                  </div>

                  <div>
                    <label htmlFor="support-details" className="block text-sm font-medium text-[var(--foreground)]">
                      What happened?
                    </label>
                    <textarea
                      id="support-details"
                      name="details"
                      required
                      rows={3}
                      value={form.details}
                      onChange={handleChange}
                      placeholder="What did you do, and what did you see?"
                      className="mt-1.5 w-full resize-y rounded-lg border border-[var(--border-strong)] bg-[var(--card)] px-3 py-2.5 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
                    />
                  </div>

                  <div>
                    <label htmlFor="support-expected" className="block text-sm font-medium text-[var(--foreground)]">
                      What did you expect?
                    </label>
                    <textarea
                      id="support-expected"
                      name="expected"
                      rows={2}
                      value={form.expected}
                      onChange={handleChange}
                      placeholder="The expected behaviour, if you know it"
                      className="mt-1.5 w-full resize-y rounded-lg border border-[var(--border-strong)] bg-[var(--card)] px-3 py-2.5 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
                    />
                  </div>

                  <div>
                    <label htmlFor="support-environment" className="block text-sm font-medium text-[var(--foreground)]">
                      Browser or environment
                    </label>
                    <input
                      id="support-environment"
                      name="environment"
                      type="text"
                      value={form.environment}
                      onChange={handleChange}
                      placeholder="Chrome on Windows, local dev, etc."
                      className="mt-1.5 h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--card)] px-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)]"
                  >
                    <Send size={15} />
                    Continue to GitHub
                  </button>
                  <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
                    GitHub issues are public. For anything sensitive, ask for a
                    private channel in a minimal issue first.
                  </p>
                </form>
              )}
            </motion.div>

            {/* FAQ */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              variants={fadeInUp}
            >
              <h2 className="flex items-center gap-2 text-xl font-bold text-[var(--foreground)]">
                <HelpCircle size={19} className="text-[var(--primary)]" />
                Common questions
              </h2>
              <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                Clear answers about the product, security, and AI limits.
              </p>

              <div className="mt-6 divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--card)] px-5">
                {faqs.map((faq) => {
                  const isOpen = openFaq === faq.question;
                  return (
                    <div key={faq.question} className="py-1">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : faq.question)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-medium text-[var(--foreground)] transition-colors hover:text-[var(--primary)]"
                      >
                        {faq.question}
                        <ChevronDown
                          size={15}
                          className={`shrink-0 text-[var(--muted-foreground)] transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="pb-4 pr-6 text-sm leading-relaxed text-[var(--muted-foreground)]">
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default SupportPage;
