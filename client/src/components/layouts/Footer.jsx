import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  ChevronUp,
  HeartPulse,
  ShieldCheck,
} from "lucide-react";

import GitHubIcon from "@/components/common/GitHubIcon";
import { SITE } from "@/config/site";

const columns = [
  {
    title: "Product",
    links: [
      { label: "Overview", href: "/#product" },
      { label: "AI safety", href: "/#ai-safety" },
      { label: "Engineering", href: "/#engineering" },
      { label: "Documentation", to: "/documentation" },
    ],
  },
  {
    title: "Workspaces",
    links: [
      { label: "Patient sign in", to: "/login" },
      { label: "Doctor sign in", to: "/login" },
      { label: "Admin sign in", to: "/admin/login" },
      { label: "Create an account", to: "/register" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Support", to: "/support" },
      { label: "Privacy policy", to: "/privacy-policy" },
      { label: "Terms of use", to: "/terms" },
      { label: "GitHub repository", href: SITE.repoUrl, external: true },
    ],
  },
];

const Footer = () => {
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 600);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <footer className="mt-auto border-t border-[var(--border)] bg-[var(--card)]">
      {/* CTA */}
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-14 sm:px-6 lg:px-8 lg:pt-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.45 }}
          className="flex flex-col gap-6 rounded-2xl border border-[var(--primary-border)] bg-[var(--primary-light)] p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
              Demo workspace
            </p>
            <h2 className="mt-2 text-xl font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-2xl">
              Explore the full patient, doctor, and admin workflow.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Create an account with sample data and see how each role fits
              together.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/register"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)]"
            >
              Create an account
              <ArrowRight size={15} />
            </Link>
            <Link
              to="/documentation"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--card)] px-5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
            >
              <BookOpen size={15} />
              Read the docs
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Main footer */}
      <div className="border-t border-[var(--border)]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.4fr_2fr] lg:px-8">
          <div className="max-w-sm">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)]">
                <HeartPulse size={17} />
              </span>
              <span className="text-sm font-semibold tracking-tight text-[var(--foreground)]">
                MediSync AI
              </span>
            </Link>

            <p className="mt-4 text-sm leading-relaxed text-[var(--muted-foreground)]">
              A role-based healthcare workspace demo for appointments, medical
              records, prescriptions, and AI-assisted health information.
            </p>

            <div className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[var(--warning-border)] bg-[var(--warning-light)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--warning)]">
              <ShieldCheck size={12} />
              Demo only — no real patient data
            </div>

            <a
              href={SITE.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:text-[var(--primary)]"
            >
              <GitHubIcon size={15} />
              Source on GitHub
            </a>
          </div>

          <div className="grid gap-8 sm:grid-cols-3">
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--foreground)]">
                  {column.title}
                </h3>
                <ul className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {link.href ? (
                        <a
                          href={link.href}
                          {...(link.external
                            ? { target: "_blank", rel: "noopener noreferrer" }
                            : {})}
                          className="text-sm text-[var(--muted-foreground)] transition-colors hover:text-[var(--primary)]"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          to={link.to}
                          className="text-sm text-[var(--muted-foreground)] transition-colors hover:text-[var(--primary)]"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-[var(--border)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-center text-xs text-[var(--muted-foreground)] sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:text-left lg:px-8">
          <p>
            &copy; {new Date().getFullYear()} MediSync AI. Demonstration
            project, not a licensed healthcare provider.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link to="/privacy-policy" className="transition-colors hover:text-[var(--primary)]">
              Privacy
            </Link>
            <Link to="/terms" className="transition-colors hover:text-[var(--primary)]">
              Terms
            </Link>
            <a
              href={SITE.issuesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[var(--primary)]"
            >
              Report an issue
            </a>
          </div>
        </div>
      </div>

      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Scroll to top"
          className="fixed bottom-6 left-6 z-40 flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)] text-[var(--text-secondary)] shadow-[var(--shadow-md)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
        >
          <ChevronUp size={17} />
        </button>
      )}
    </footer>
  );
};

export default Footer;
