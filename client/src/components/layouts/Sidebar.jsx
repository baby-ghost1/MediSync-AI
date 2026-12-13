
import { useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

import {
  LayoutDashboard,
  CalendarDays,
  Users,
  UserRound,
  BrainCircuit,
  FileHeart,
  Bell,
  ClipboardList,
  Settings,
  HeartPulse,
  Stethoscope,
  Pill,
  Activity,
  Lightbulb,
  FileText,
  TrendingUp,
  FileSearch,
} from "lucide-react";

import Badge from "@/components/ui/Badge";
import { useAuth } from "@/hooks/useAuth";
import useAppStore from "@/store/appStore";
import useFocusTrap from "@/hooks/useFocusTrap";

const Sidebar = () => {
  // Sidebar is always fully expanded; there is no collapsed mode.
  const collapsed = false;
  const { user } = useAuth();
  const { mobileMenuOpen, setMobileMenuOpen } = useAppStore();
  const focusTrapRef = useFocusTrap(mobileMenuOpen);
  const location = useLocation();
  const [hovered, setHovered] = useState(null);

  const menu = useMemo(() => {
    const role = user?.role || "patient";
    const isDoctor = role === "doctor";
    const isAdmin = role === "admin";
    const prefix = isDoctor ? "/doctor" : isAdmin ? "/admin" : "/patient";

    if (isAdmin) {
      return [
        {
          title: "MAIN",
          items: [
            { title: "Dashboard", icon: LayoutDashboard, path: "/admin/dashboard" },
            { title: "Users", icon: Users, path: "/admin/users" },
            { title: "Doctors", icon: Stethoscope, path: "/admin/doctors" },
            { title: "Patients", icon: UserRound, path: "/admin/patients" },
            { title: "Appointments", icon: CalendarDays, path: "/admin/appointments" },
          ],
        },
        {
          title: "MONITORING",
          items: [
            { title: "Reports", icon: FileHeart, path: "/admin/reports" },
            { title: "Prescriptions", icon: ClipboardList, path: "/admin/prescriptions" },
            { title: "Analytics", icon: TrendingUp, path: "/admin/analytics" },
          ],
        },
        {
          title: "SYSTEM",
          items: [
            { title: "Audit Logs", icon: FileSearch, path: "/admin/audit-logs" },
            { title: "Notifications", icon: Bell, path: "/admin/notifications" },
            { title: "Settings", icon: Settings, path: "/admin/settings" },
          ],
        },
      ];
    }

    return [
      {
        title: "MAIN",
        items: [
          { title: "Dashboard", icon: LayoutDashboard, path: `${prefix}/dashboard` },
          { title: "Appointments", icon: CalendarDays, path: `${prefix}/appointments` },
          ...(!isDoctor ? [{ title: "Doctors", icon: Stethoscope, path: `${prefix}/doctors` }] : []),
          { title: isDoctor ? "Patients" : "My Patients", icon: Users, path: `${prefix}/patients` },
        ],
      },
      {
        title: "HEALTHCARE",
        items: [
          { title: isDoctor ? "Reports" : "Medical Records", icon: FileHeart, path: `${prefix}/reports` },
          { title: "Prescriptions", icon: ClipboardList, path: `${prefix}/prescriptions` },
          ...(!isDoctor ? [{ title: "Medical History", icon: FileText, path: `${prefix}/medical-history` }] : []),
          ...(isDoctor ? [{ title: "Consultation Notes", icon: FileText, path: `${prefix}/consultation-notes` }] : []),
          ...(isDoctor ? [{ title: "Templates", icon: ClipboardList, path: `${prefix}/prescription-templates` }] : []),
          ...(isDoctor ? [{ title: "Schedule", icon: CalendarDays, path: `${prefix}/schedule` }] : []),
          { title: isDoctor ? "AI Analysis" : "AI Assistant", icon: BrainCircuit, path: isDoctor ? `${prefix}/ai-analysis` : `${prefix}/ai-assistant`, badge: "AI" },
        ],
      },
      {
        title: "AI TOOLS",
        items: [
          { title: "Symptom Checker", icon: Stethoscope, path: `${prefix}/ai/symptom-checker` },
          { title: "Medicine Info", icon: Pill, path: `${prefix}/ai/medicine-info` },
          { title: isDoctor ? "Health Tips" : "Health Score", icon: Activity, path: isDoctor ? `${prefix}/ai/health-tips` : `${prefix}/ai/health-score` },
          ...(!isDoctor ? [{ title: "Health Tips", icon: Lightbulb, path: `${prefix}/ai/health-tips` }] : []),
          ...(!isDoctor ? [{ title: "Report Summary", icon: FileText, path: `${prefix}/ai/report-summary` }] : []),
        ],
      },
      {
        title: "SYSTEM",
        items: [
          { title: "Notifications", icon: Bell, path: `${prefix}/notifications` },
          { title: "Profile", icon: UserRound, path: `${prefix}/profile` },
          { title: "Settings", icon: Settings, path: `${prefix}/settings` },
          // { title: "Help Center", icon: HelpCircle, path: "/help" },
        ],
      },
    ];
  }, [user?.role]);

  return (
    <>
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
        />
      )}

      <aside
        ref={focusTrapRef}
        className={`
          fixed left-0 top-0 z-50
          flex h-screen w-[220px] shrink-0 flex-col
          overflow-hidden
          border-r border-[var(--border)]
          bg-[var(--sidebar)]
          shadow-[var(--shadow-sm)]
          -translate-x-full
          lg:translate-x-0
          ${mobileMenuOpen ? "translate-x-0" : ""}
        `}
      >
        {/* Logo */}

        <div className="flex h-16 items-center justify-between border-b border-[var(--border)] px-5">
          <div className="flex items-center gap-3">
            <div
              className="
                flex h-10 w-10 items-center justify-center
                rounded-xl
                border border-[var(--primary)]
                bg-[var(--primary)]
                text-[var(--primary-foreground)]
              "
            >
              <HeartPulse size={18} />
            </div>

            
              {!collapsed && (
                <div
                >
                  <h2 className="text-base font-bold tracking-tight text-[var(--foreground)]">
                    MediSync AI
                  </h2>

                  <p className="text-xs text-[var(--muted-foreground)]">
                    Healthcare platform
                  </p>
                </div>
              )}
            
          </div>

        </div>

        {/* Navigation */}

        <div className="flex-1 overflow-y-auto px-3 py-2">
          {menu.map((section) => (
            <div key={section.title} className="mb-6">
              
                {!collapsed && (
                  <p
                    className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted-foreground)]"
                  >
                    {section.title}
                  </p>
                )}
              

              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    location.pathname === item.path;

                  return (
                    <div
                      key={item.path}
                      className="relative"
                      onMouseEnter={() =>
                        setHovered(item.path)
                      }
                      onMouseLeave={() =>
                        setHovered(null)
                      }
                    >
                      <NavLink
                        to={item.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`
                          group
                          relative
                          flex items-center gap-3
                          rounded-xl
                          px-3 py-3
                          transition-colors duration-150
                          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]

                          ${
                            active
                              ? `
                                  bg-[var(--primary-light)]
                                  font-semibold
                                  text-[var(--primary)]
                                `
                              : `
                                  text-[var(--text-secondary)]
                                  hover:bg-[var(--surface-hover)]
                                  hover:text-[var(--foreground)]
                                `
                          }
                        `}
                      >
                        {active && (
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-full bg-[var(--primary)]"
                          />
                        )}
                        <Icon
                          size={19}
                          className="shrink-0"
                        />

                        
                          {!collapsed && (
                            <div
                              className="flex flex-1 items-center justify-between"
                            >
                              <span className="truncate text-sm font-semibold">
                                {item.title}
                              </span>

                              {item.badge &&
                                (typeof item.badge ===
                                "number" ? (
                                  <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--danger)] px-1.5 text-[10px] font-bold text-[var(--primary-foreground)]">
                                    {item.badge}
                                  </span>
                                ) : (
                                  <Badge
                                    variant="primary"
                                    size="xs"
                                  >
                                    {item.badge}
                                  </Badge>
                                ))}
                            </div>
                          )}
                        
                      </NavLink>

                      {collapsed &&
                        hovered === item.path && (
                          <div
                            className="absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-lg border border-slate-900 bg-slate-900 px-3 py-2 text-xs font-medium text-white shadow-[var(--shadow-md)]"
                          >
                            {item.title}
                          </div>
                        )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;




