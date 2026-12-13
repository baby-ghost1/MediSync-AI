import { Outlet } from "react-router-dom";

const AuthLayout = () => {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--background)]">
      {/* Background blurs */}

      {/* Decorative grid */}
      <div className="absolute inset-0 opacity-[0.03] [background-image:linear-gradient(to_right,var(--primary)_1px,transparent_1px),linear-gradient(to_bottom,var(--primary)_1px,transparent_1px)] [background-size:48px_48px]" />

      {/* Page */}
      <div className="relative flex min-h-screen items-center justify-center px-4 py-12 md:py-16">
        <div
          className="w-full"
        >
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
