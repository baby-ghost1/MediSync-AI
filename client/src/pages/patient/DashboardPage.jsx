import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Activity,
  AlertCircle,
  Bell,
  BrainCircuit,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  HeartPulse,
  Phone,
  Stethoscope,
  UserRound,
} from "lucide-react";

import Card from "@/components/ui/Card";
import CardHeader from "@/components/ui/CardHeader";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Avatar from "@/components/ui/Avatar";
import StatCard from "@/components/common/StatCard";
import { DashboardGridSkeleton } from "@/components/ui/Skeletons";
import patientService from "@/services/patient.service";
import appointmentService from "@/services/appointment.service";
import notificationService from "@/services/notification.service";
import { useApiQuery } from "@/hooks/useQuery";
import ROUTES from "@/routes/routeConstants";

const formatAppointmentDate = (value, time) => {
  if (!value) return "Date to be confirmed";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date to be confirmed";

  const formatted = date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return time ? `${formatted} · ${time}` : formatted;
};

const formatNotificationTime = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
};

const getProfileCompletion = (patient, user) => {
  const fields = [
    user?.firstName,
    user?.lastName,
    user?.email,
    patient?.dob,
    patient?.gender,
    patient?.bloodGroup,
    patient?.height,
    patient?.weight,
    patient?.emergencyContact?.name,
    patient?.emergencyContact?.phone,
  ];

  const filled = fields.filter(Boolean).length;

  return Math.round((filled / fields.length) * 100);
};

const DashboardPage = () => {
  const profileQuery = useApiQuery({
    queryKey: ["patient", "dashboard"],
    queryFn: () => patientService.getDashboard(),
  });

  const upcomingQuery = useApiQuery({
    queryKey: ["patient", "appointments", "upcoming"],
    queryFn: () => appointmentService.getUpcoming(),
  });

  const totalQuery = useApiQuery({
    queryKey: ["patient", "appointments", "total"],
    queryFn: () => appointmentService.getAppointments({ limit: 1 }),
  });

  const notificationsQuery = useApiQuery({
    queryKey: ["notifications", "dashboard"],
    queryFn: () => notificationService.getNotifications({ limit: 4 }),
  });

  const unreadQuery = useApiQuery({
    queryKey: ["notifications", "unread-count"],
    queryFn: () => notificationService.getUnreadCount(),
  });

  if (profileQuery.isLoading) return <DashboardGridSkeleton />;

  if (profileQuery.error) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
        <AlertCircle size={24} className="text-[var(--danger)]" />
        <p className="text-sm text-[var(--danger)]">
          We couldn&apos;t load your dashboard. Please refresh the page.
        </p>
      </div>
    );
  }

  const patient = profileQuery.data?.data || {};
  const user = patient.user || {};
  const patientName =
    [user.firstName, user.lastName].filter(Boolean).join(" ") || "Patient";

  const upcoming = upcomingQuery.data?.data || [];
  const notifications = notificationsQuery.data?.data || [];
  const unread = unreadQuery.data?.data?.unread ?? 0;
  const totalAppointments = totalQuery.data?.pagination?.total ?? 0;
  const profileCompletion = getProfileCompletion(patient, user);

  const allergies = patient.allergies || [];
  const conditions = patient.chronicDiseases || [];
  const emergencyContact = patient.emergencyContact || {};

  const statItems = [
    {
      title: "Upcoming visits",
      value: upcoming.length,
      icon: CalendarDays,
      color: "from-[var(--primary)] to-[var(--info)]",
    },
    {
      title: "Total appointments",
      value: totalAppointments,
      icon: ClipboardList,
      color: "from-[var(--accent)] to-[var(--primary)]",
    },
    {
      title: "Unread updates",
      value: unread,
      icon: Bell,
      color: "from-[var(--warning)] to-[var(--danger)]",
    },
    {
      title: "Profile complete",
      value: `${profileCompletion}%`,
      icon: UserRound,
      color: "from-[var(--success)] to-[#059669]",
    },
  ];

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-4 rounded-[28px] border border-[var(--border)]/70 bg-[var(--card)]/80 p-6 shadow-[var(--shadow-card)] lg:flex-row lg:items-center"
      >
        <div>
          <Badge variant="primary" size="md">Welcome back</Badge>
          <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            {patientName}
          </h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Your visits, records, and care updates in one place.
          </p>
        </div>
        <Link to={ROUTES.PATIENT.BOOK_APPOINTMENT}>
          <Button size="lg" variant="primary">
            Book appointment
          </Button>
        </Link>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statItems.map((item, i) => (
          <StatCard key={item.title} index={i} {...item} />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card>
            <CardHeader
              title="Upcoming appointments"
              subtitle="Your scheduled consultations"
              action={
                <Link to={ROUTES.PATIENT.APPOINTMENTS}>
                  <Button variant="ghost" size="sm" rightIcon={<ChevronRight size={14} />}>
                    View all
                  </Button>
                </Link>
              }
            />
            <div className="space-y-3">
              {upcoming.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--secondary)] p-6 text-center">
                  <CalendarDays size={22} className="mx-auto text-[var(--muted-foreground)]" />
                  <p className="mt-3 text-sm font-medium text-[var(--foreground)]">
                    No upcoming appointments
                  </p>
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    Book a consultation when you need one.
                  </p>
                  <Link to={ROUTES.PATIENT.BOOK_APPOINTMENT} className="mt-4 inline-block">
                    <Button size="sm" variant="secondary">
                      Find a doctor
                    </Button>
                  </Link>
                </div>
              ) : (
                upcoming.slice(0, 4).map((apt) => {
                  const doctor = apt.doctor || {};
                  const doctorUser = doctor.user || {};
                  const doctorName =
                    [doctorUser.firstName, doctorUser.lastName]
                      .filter(Boolean)
                      .join(" ") || "Doctor";

                  return (
                    <Link key={apt._id} to={`${ROUTES.PATIENT.APPOINTMENTS}/${apt._id}`}>
                      <motion.div
                        whileHover={{ y: -2 }}
                        className="flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 transition-all duration-300 hover:shadow-[var(--shadow-card-hover)] sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <Avatar
                            src={doctorUser.avatar?.url}
                            name={doctorName}
                            size="md"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[var(--foreground)]">
                              {doctorName}
                            </p>
                            <p className="text-xs text-[var(--muted-foreground)]">
                              {doctor.specialization || "General consultation"}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Badge variant="secondary" size="sm">
                            {formatAppointmentDate(
                              apt.appointmentDate,
                              apt.appointmentTime
                            )}
                          </Badge>
                          <Badge
                            variant={apt.status === "confirmed" ? "success" : "warning"}
                            size="sm"
                          >
                            {apt.status}
                          </Badge>
                        </div>
                      </motion.div>
                    </Link>
                  );
                })
              )}
            </div>
          </Card>

          <Card className="overflow-hidden border-0 bg-[var(--primary)] text-[var(--primary-foreground)]">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <Badge variant="secondary" size="md">AI assistant</Badge>
                <h2 className="mt-4 text-xl font-bold leading-tight sm:text-2xl">
                  A clearer starting point for your visit.
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--primary-foreground)]/80">
                  Understand a report, prepare questions, and get general health
                  information. Answers are educational, not a diagnosis.
                </p>
                <Link to={ROUTES.PATIENT.AI_ASSISTANT}>
                  <Button className="mt-5" variant="secondary" size="md">
                    Open AI assistant
                  </Button>
                </Link>
              </div>
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ repeat: Infinity, duration: 4 }}
                className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-[var(--primary-foreground)]/15"
              >
                <BrainCircuit size={56} />
              </motion.div>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Your health profile"
              subtitle="Details your care team can reference"
              action={
                <Link to={ROUTES.PATIENT.PROFILE}>
                  <Button variant="ghost" size="sm" rightIcon={<ChevronRight size={14} />}>
                    Edit
                  </Button>
                </Link>
              }
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--secondary)] p-4">
                <div className="flex items-center gap-2 text-[var(--muted-foreground)]">
                  <HeartPulse size={15} />
                  <span className="text-xs font-medium">Blood group</span>
                </div>
                <p className="mt-2 text-lg font-semibold text-[var(--foreground)]">
                  {patient.bloodGroup || "Not added"}
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border)] bg-[var(--secondary)] p-4">
                <div className="flex items-center gap-2 text-[var(--muted-foreground)]">
                  <Phone size={15} />
                  <span className="text-xs font-medium">Emergency contact</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-[var(--foreground)]">
                  {emergencyContact.name || "Not added"}
                </p>
                {emergencyContact.phone && (
                  <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                    {emergencyContact.phone}
                    {emergencyContact.relation ? ` · ${emergencyContact.relation}` : ""}
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-[var(--border)] bg-[var(--secondary)] p-4">
                <p className="text-xs font-medium text-[var(--muted-foreground)]">
                  Allergies
                </p>
                {allergies.length === 0 ? (
                  <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                    None recorded
                  </p>
                ) : (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {allergies.map((allergy) => (
                      <Badge key={allergy} variant="danger" size="sm">
                        {allergy}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-[var(--border)] bg-[var(--secondary)] p-4">
                <p className="text-xs font-medium text-[var(--muted-foreground)]">
                  Chronic conditions
                </p>
                {conditions.length === 0 ? (
                  <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                    None recorded
                  </p>
                ) : (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {conditions.map((condition) => (
                      <Badge key={condition} variant="warning" size="sm">
                        {condition}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {profileCompletion < 100 && (
              <div className="mt-4 flex flex-col gap-3 rounded-xl border border-[var(--info-border)] bg-[var(--info-light)] p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-relaxed text-[var(--info)]">
                  Your profile is {profileCompletion}% complete. Adding the
                  missing details helps your care team prepare.
                </p>
                <Link
                  to={ROUTES.PATIENT.PROFILE}
                  className="shrink-0 text-xs font-semibold text-[var(--info)] underline-offset-4 hover:underline"
                >
                  Complete profile
                </Link>
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Notifications"
              subtitle="Latest updates"
              action={
                <Link to={ROUTES.PATIENT.NOTIFICATIONS}>
                  <Button variant="ghost" size="sm" rightIcon={<ChevronRight size={14} />}>
                    View all
                  </Button>
                </Link>
              }
            />
            <div className="space-y-3">
              {notifications.length === 0 ? (
                <p className="py-6 text-center text-sm text-[var(--muted-foreground)]">
                  No notifications yet
                </p>
              ) : (
                notifications.map((note) => (
                  <motion.div
                    key={note._id}
                    whileHover={{ x: 2 }}
                    className="flex items-start gap-2.5 rounded-2xl border border-[var(--border)]/60 bg-[var(--secondary)] p-3"
                  >
                    <div className="rounded-lg bg-[var(--primary-light)] p-1.5 text-[var(--primary)]">
                      <Bell size={14} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-semibold text-[var(--foreground)]">
                          {note.title || "Update"}
                        </p>
                        {!note.isRead && (
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--primary)]" />
                        )}
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-[var(--muted-foreground)]">
                        {note.message}
                      </p>
                      <p className="mt-1 text-[10px] text-[var(--muted-foreground)]">
                        {formatNotificationTime(note.createdAt)}
                      </p>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </Card>

          <Card>
            <CardHeader title="Quick actions" />
            <div className="grid grid-cols-2 gap-3">
              {[
                { title: "Book", icon: CalendarDays, to: ROUTES.PATIENT.BOOK_APPOINTMENT },
                { title: "Doctors", icon: Stethoscope, to: ROUTES.PATIENT.APPOINTMENTS },
                { title: "AI Chat", icon: BrainCircuit, to: ROUTES.PATIENT.AI_ASSISTANT },
                { title: "Reports", icon: Activity, to: ROUTES.PATIENT.REPORTS },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <Link key={action.title} to={action.to}>
                    <motion.button
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      className="w-full rounded-2xl border border-[var(--border)] bg-[var(--secondary)] p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--primary)]/50 hover:bg-[var(--primary-light)]"
                    >
                      <Icon size={22} className="mx-auto text-[var(--primary)]" />
                      <p className="mt-2 text-xs font-semibold text-[var(--foreground)]">
                        {action.title}
                      </p>
                    </motion.button>
                  </Link>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
