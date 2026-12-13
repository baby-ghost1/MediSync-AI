import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";

import {
  ChevronDown,
  Menu,
  Settings,
  Stethoscope,
  User,
  X,
} from "lucide-react";

import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Dropdown from "@/components/ui/Dropdown";
import GitHubIcon from "@/components/common/GitHubIcon";

import { useAuth } from "@/hooks/useAuth";
import NotificationDropdown from "@/components/common/NotificationDropdown";
import useAppStore from "@/store/appStore";
import authService from "@/services/auth.service";
import ROUTES from "@/routes/routeConstants";
import { SITE } from "@/config/site";

const publicLinks = [
  { label: "Product", href: "/#product" },
  { label: "AI safety", href: "/#ai-safety" },
  { label: "Engineering", href: "/#engineering" },
  { label: "Documentation", to: "/documentation" },
  { label: "Support", to: "/support" },
];

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();

  const [scrolled, setScrolled] = useState(false);
  const [publicMenuPath, setPublicMenuPath] = useState(null);
  const publicMenuOpen =
    publicMenuPath !== null && publicMenuPath === location.pathname;
  const setPublicMenuOpen = (open) =>
    setPublicMenuPath(open ? location.pathname : null);

  const { setMobileMenuOpen } = useAppStore();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setPublicMenuPath(null);
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setMobileMenuOpen]);

  useEffect(() => {
    if (!publicMenuOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [publicMenuOpen]);

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch {
      // Proceed with client-side logout even if the API call fails.
    }
    logout(true);
  };

  const userFullName =
    user?.firstName && user?.lastName
      ? `${user.firstName} ${user.lastName}`
      : user?.name || "Guest";

  const userRole = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : "Patient";

  const getProfileRoute = () => {
    if (!user?.role) return ROUTES.LOGIN;
    const roleKey = user.role.toUpperCase();
    return ROUTES[roleKey]?.PROFILE || ROUTES[roleKey]?.SETTINGS || ROUTES.LOGIN;
  };

  const getSettingsRoute = () => {
    if (!user?.role) return ROUTES.LOGIN;
    const roleKey = user.role.toUpperCase();
    return ROUTES[roleKey]?.SETTINGS || ROUTES.LOGIN;
  };

  const profileItems = [
    {
      label: "Profile",
      icon: User,
      onClick: () => {
        navigate(getProfileRoute());
        setMobileMenuOpen(false);
      },
    },
    {
      label: "Settings",
      icon: Settings,
      onClick: () => {
        navigate(getSettingsRoute());
        setMobileMenuOpen(false);
      },
    },
    { divider: true },
    {
      label: "Logout",
      onClick: handleLogout,
    },
  ];

  const breadcrumb = location.pathname
    .split("/")
    .filter(Boolean)
    .map((segment) =>
      segment
        .replace(/-/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase())
    );

  const logo = (
    <Link
      to={isAuthenticated ? "/dashboard" : "/"}
      aria-label="MediSync AI home"
      className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)]">
        <Stethoscope size={17} />
      </span>
      <span className="flex flex-col">
        <span className="text-sm font-semibold tracking-tight text-[var(--foreground)]">
          MediSync AI
        </span>
        <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
          Healthcare workspace
        </span>
      </span>
    </Link>
  );

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full border-b bg-[var(--navbar)] transition-shadow duration-150 ${
          scrolled
            ? "border-[var(--border)] shadow-[var(--shadow-sm)]"
            : "border-transparent"
        }`}
      >
        <div className="flex h-16 w-full items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open workspace navigation"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] lg:hidden"
                >
                  <Menu size={18} />
                </button>

                <div className="lg:hidden">{logo}</div>

                <nav
                  aria-label="Breadcrumb"
                  className="hidden min-w-0 items-center gap-2 text-xs text-[var(--muted-foreground)] lg:flex"
                >
                  {breadcrumb.map((item, index) => (
                    <span key={`${item}-${index}`} className="flex items-center gap-2">
                      {index > 0 && <span aria-hidden="true">/</span>}
                      <span
                        className={
                          index === breadcrumb.length - 1
                            ? "font-semibold text-[var(--foreground)]"
                            : ""
                        }
                      >
                        {item}
                      </span>
                    </span>
                  ))}
                </nav>
              </>
            ) : (
              <>
                {logo}

                <nav
                  aria-label="Main navigation"
                  className="ml-8 hidden items-center gap-1 lg:flex"
                >
                  {publicLinks.map((link) =>
                    link.href ? (
                      <a
                        key={link.label}
                        href={link.href}
                        className="rounded-lg px-3 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <NavLink
                        key={link.label}
                        to={link.to}
                        className={({ isActive }) =>
                          `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                            isActive
                              ? "bg-[var(--primary-light)] text-[var(--primary)]"
                              : "text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
                          }`
                        }
                      >
                        {link.label}
                      </NavLink>
                    )
                  )}
                </nav>
              </>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {isAuthenticated ? (
              <>
                <NotificationDropdown />

                <Dropdown
                  trigger={
                    <button
                      type="button"
                      className="ml-1 flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] px-2 py-1.5 transition-colors hover:bg-[var(--surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                    >
                      <Avatar
                        src={user?.avatar?.url}
                        name={userFullName}
                        size="xs"
                      />
                      <span className="hidden text-left lg:block">
                        <span className="block text-xs font-semibold text-[var(--foreground)]">
                          {userFullName}
                        </span>
                        <span className="block text-[10px] capitalize text-[var(--muted-foreground)]">
                          {userRole}
                        </span>
                      </span>
                      <ChevronDown
                        size={14}
                        className="hidden text-[var(--muted-foreground)] lg:block"
                      />
                    </button>
                  }
                  items={profileItems}
                />
              </>
            ) : (
              <>
                <a
                  href={SITE.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="MediSync AI on GitHub"
                  className="hidden h-9 w-9 items-center justify-center rounded-lg text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)] sm:flex"
                >
                  <GitHubIcon size={17} />
                </a>

                <Link to="/login" className="hidden sm:block">
                  <Button variant="ghost" size="sm">
                    Sign in
                  </Button>
                </Link>
                <Link to="/register" className="hidden sm:block">
                  <Button variant="primary" size="sm">
                    Get started
                  </Button>
                </Link>

                <button
                  type="button"
                  onClick={() => setPublicMenuOpen(true)}
                  aria-label="Open menu"
                  aria-expanded={publicMenuOpen}
                  aria-controls="public-mobile-menu"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] lg:hidden"
                >
                  <Menu size={18} />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Public mobile menu */}
      {!isAuthenticated && publicMenuOpen && (
        <div className="lg:hidden">
          <div
            className="fixed inset-0 z-[60] bg-slate-950/40"
            onClick={() => setPublicMenuOpen(false)}
            aria-hidden="true"
          />
          <aside
            id="public-mobile-menu"
            className="fixed inset-y-0 right-0 z-[61] flex w-[min(320px,88vw)] flex-col border-l border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-xl)]"
          >
            <div className="flex h-16 items-center justify-between border-b border-[var(--border)] px-5">
              <span className="text-sm font-semibold text-[var(--foreground)]">Menu</span>
              <button
                type="button"
                onClick={() => setPublicMenuOpen(false)}
                aria-label="Close menu"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
              >
                <X size={18} />
              </button>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto p-4">
              {publicLinks.map((link) =>
                link.href ? (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => setPublicMenuOpen(false)}
                    className="block rounded-xl px-4 py-3 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
                  >
                    {link.label}
                  </a>
                ) : (
                  <NavLink
                    key={link.label}
                    to={link.to}
                    onClick={() => setPublicMenuOpen(false)}
                    className="block rounded-xl px-4 py-3 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
                  >
                    {link.label}
                  </NavLink>
                )
              )}

              <a
                href={SITE.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
              >
                <GitHubIcon size={16} />
                Source on GitHub
              </a>
            </nav>

            <div className="space-y-2 border-t border-[var(--border)] p-4">
              <Link to="/login" onClick={() => setPublicMenuOpen(false)} className="block">
                <Button variant="secondary" size="md" fullWidth>
                  Sign in
                </Button>
              </Link>
              <Link to="/register" onClick={() => setPublicMenuOpen(false)} className="block">
                <Button variant="primary" size="md" fullWidth>
                  Create an account
                </Button>
              </Link>
            </div>
          </aside>
        </div>
      )}

    </>
  );
};

export default Navbar;
