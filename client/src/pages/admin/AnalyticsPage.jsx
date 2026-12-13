import { useState } from "react";
import { motion } from "framer-motion";
import {
  Users, UserCog, CalendarDays, BrainCircuit,
  Activity, HeartPulse,
} from "lucide-react";

import Card from "@/components/ui/Card";
import CardHeader from "@/components/ui/CardHeader";
import PageHeader from "@/components/common/PageHeader";
import SectionLoader from "@/components/common/SectionLoader";
import adminService from "@/services/admin.service";
import { useApiQuery } from "@/hooks/useQuery";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
};

const formatNumber = (n) => {
  if (n === undefined || n === null) return "-";
  if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
  if (n >= 1000) return (n / 1000).toFixed(1) + "K";
  return String(n);
};

const AnalyticsPage = () => {
  const [period, setPeriod] = useState("monthly");
  const { data, isLoading } = useApiQuery({
    queryKey: ["admin-analytics", period],
    queryFn: () => adminService.getAnalytics({ period }),
  });
  if (isLoading) return <SectionLoader />;
  const a = data?.analytics || data?.data || data || {};
  const stats = a.stats || {};
  const metrics = [
    { title: "Total Users", value: formatNumber(stats.totalUsers), icon: Users, color: "text-[var(--primary)]" },
    { title: "Active Doctors", value: formatNumber(stats.totalDoctors), icon: UserCog, color: "text-[var(--accent)]" },
    { title: "Appointments", value: formatNumber(stats.totalAppointments), icon: CalendarDays, color: "text-[var(--warning)]" },
    { title: "AI Analyses", value: formatNumber(stats.aiAnalyses), icon: BrainCircuit, color: "text-[var(--info)]" },
    { title: "Verified Users", value: formatNumber(stats.verifiedUsers), icon: HeartPulse, color: "text-[var(--success)]" },
    { title: "Pending Appointments", value: formatNumber(stats.pendingAppointments), icon: Activity, color: "text-[var(--accent)]" },
  ];
  const chartData = a.chartData || a.monthlyData || [];
  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8">
      <motion.div variants={itemVariants}>
        <PageHeader title="Platform Analytics" description="Comprehensive platform metrics and insights">
          <div className="flex gap-2">
            {["weekly", "monthly", "yearly"].map((p) => (
              <button key={p} onClick={() => setPeriod(p)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ${
                  period === p
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[var(--shadow-sm)]"
                    : "border border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--primary)]/50 hover:text-[var(--primary)] bg-[var(--card)]"
                }`}
              >{p.charAt(0).toUpperCase() + p.slice(1)}</button>
            ))}
          </div>
        </PageHeader>
      </motion.div>
      <motion.div variants={itemVariants} className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {metrics.map((item) => {
          const Icon = item.icon;
          return (
            <motion.div key={item.title} whileHover={{ y: -4 }} className="h-full">
              <Card className="relative overflow-hidden h-full transition-all duration-300 hover:shadow-[var(--shadow-card-hover)]">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-[var(--muted-foreground)]">{item.title}</p>
                    <h2 className="mt-3 text-4xl font-black text-[var(--foreground)]">{item.value}</h2>
                  </div>
                  <Icon size={28} className={item.color} />
                </div>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader title="Activity" subtitle={`Appointments (${period})`} />
          <div className="h-64 flex items-end gap-2">
            {chartData.length === 0 ? (
              <p className="w-full text-center text-[var(--muted-foreground)]">No data available for this period</p>
            ) : (
              chartData.map((item, i) => (
                <div key={item.month || i} className="flex-1 flex flex-col items-center gap-1">
                  <motion.div
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 0.8, delay: i * 0.05 }}
                    className="w-full rounded-t-[var(--radius-sm)] bg-[var(--primary)] transition-all duration-300"
                    style={{ height: `${item.value ? (item.value / Math.max(...chartData.map((d) => d.value || 1))) * 100 : 4}%` }}
                  />
                  <span className="text-[10px] text-[var(--muted-foreground)]">{item.month || item.label || ""}</span>
                </div>
              ))
            )}
          </div>
        </Card>
      </motion.div>
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader title="Distribution" subtitle="Platform breakdown" />
          <div className="space-y-6">
            {[
              { label: "Patients", value: stats.totalPatients, color: "bg-[var(--primary)]" },
              { label: "Doctors", value: stats.totalDoctors, color: "bg-[var(--accent)]" },
              { label: "Admins", value: stats.totalAdmins, color: "bg-[var(--success)]" },
            ].map((item) => {
              const total = stats.totalUsers || 1;
              const pct = item.value ? Math.round((item.value / total) * 100) : 0;
              return (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-medium text-[var(--foreground)]">{item.label}</span>
                    <span className="text-[var(--muted-foreground)]">{formatNumber(item.value)}</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-[var(--secondary)]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 1, delay: 0.2 }}
                      className={`h-full rounded-full ${item.color}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </motion.div>
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader title="Status Breakdown" subtitle="Appointment states" />
          <div className="space-y-6">
            {[
              { label: "Completed", value: stats.completedAppointments, color: "bg-[var(--success)]" },
              { label: "Confirmed", value: stats.confirmedAppointments, color: "bg-[var(--primary)]" },
              { label: "Pending", value: stats.pendingAppointments, color: "bg-[var(--warning)]" },
              { label: "Cancelled", value: stats.cancelledAppointments, color: "bg-[var(--danger)]" },
            ].map((item) => {
              const total = stats.totalAppointments || 1;
              const pct = item.value ? Math.round((item.value / total) * 100) : 0;
              return (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-medium text-[var(--foreground)]">{item.label}</span>
                    <span className="text-[var(--muted-foreground)]">{formatNumber(item.value)}</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-[var(--secondary)]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 1, delay: 0.2 }}
                      className={`h-full rounded-full ${item.color}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
};

export default AnalyticsPage;
