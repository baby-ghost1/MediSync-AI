import { motion } from "framer-motion";
import { ShieldOff, ArrowLeft, Home, Lock } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

const MotionLink = motion(Link);

const ForbiddenPage = () => {
  const navigate = useNavigate();

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--background)] px-6">

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-3xl rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-sm)]"
      >
        <div className="relative overflow-hidden rounded-xl bg-[var(--card)] p-8 text-center sm:p-12">

          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--danger)]/20 bg-[var(--danger-light)] px-4 py-1.5 text-xs font-medium text-[var(--danger)] shadow-sm"
          >
            <span className="relative inline-flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--danger)]/60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--danger)]" />
            </span>
            Access Denied &bull; Error 403
          </motion.div>

          <div className="relative mt-10 flex items-center justify-center">
            <span aria-hidden="true" className="absolute select-none text-[140px] font-black leading-none tracking-tighter text-[var(--muted)] sm:text-[180px] lg:text-[240px]">
              403
            </span>
            <motion.h1
              animate={{ y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut" }}
              className="relative bg-[var(--danger)] bg-clip-text text-[100px] font-black leading-none tracking-tighter text-transparent sm:text-[120px] lg:text-[200px]"
            >
              403
            </motion.h1>
          </div>

          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl"
          >
            Access Forbidden
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mx-auto mt-3 max-w-xl text-base leading-7 text-[var(--muted-foreground)]"
          >
            You don't have permission to access this page. Please contact your
            administrator if you believe this is a mistake.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-8 flex flex-wrap justify-center gap-4 sm:mt-12"
          >
            <MotionLink
              to="/"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className="group relative inline-flex h-12 items-center gap-2.5 overflow-hidden rounded-xl bg-[var(--danger)] px-8 text-base font-semibold text-[var(--danger-foreground)] shadow-lg transition-shadow duration-300 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
            >
              <Home size={18} className="relative" />
              <span className="relative">Go Home</span>
            </MotionLink>

            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => navigate(-1)}
              className="inline-flex h-12 items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)]/60 px-8 text-base font-semibold text-[var(--foreground)] shadow-sm transition-all duration-200 hover:border-[var(--border-hover)] hover:bg-[var(--card)]/80 hover:shadow-md"
            >
              <ArrowLeft size={18} />
              Go Back
            </motion.button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-12 grid gap-4 sm:grid-cols-3"
          >
            {[
              { icon: Lock, value: "Restricted", label: "Admin Only", color: "text-[var(--danger)]" },
              { icon: ShieldOff, value: "No Access", label: "Limited Role", color: "text-[var(--warning)]" },
              { icon: Home, value: "Contact", label: "Support Team", color: "text-[var(--accent)]" },
            ].map((item) => (
              <motion.div
                key={item.label}
                whileHover={{ y: -4 }}
                className="group cursor-default rounded-2xl border border-[var(--border)]/50 bg-[var(--card)] p-5 text-left transition-all duration-300 hover:shadow-lg sm:p-6"
              >
                <item.icon className={`mb-3 h-6 w-6 ${item.color}`} />
                <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">{item.value}</h3>
                <p className="mt-0.5 text-sm font-medium text-[var(--muted-foreground)]">{item.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.div>
    </main>
  );
};

export default ForbiddenPage;
