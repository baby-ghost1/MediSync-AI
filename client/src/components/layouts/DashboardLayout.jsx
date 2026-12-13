import { Outlet } from "react-router-dom";

import Navbar from "@/components/layouts/Navbar";
import Sidebar from "@/components/layouts/Sidebar";
import { SocketReconnecting } from "@/components/common/SocketStatus";
import useAppStore from "@/store/appStore";

const DashboardLayout = () => {
  const { mobileMenuOpen } = useAppStore();

  return (
    <div
      className="
        min-h-dvh
        bg-[var(--background)]
        text-[var(--foreground)]
      "
    >
      {/* Desktop sidebar always visible; mobile sidebar shown as overlay */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>
      
        {mobileMenuOpen && (
          <div className="lg:hidden">
            <Sidebar />
          </div>
        )}
      

      <div
        className="lg:ml-[220px]"
      >
        <Navbar />

        <SocketReconnecting />

        <main
          className="
            min-h-[calc(100dvh-4rem)]
            pt-6 sm:pt-8
          "
        >
          <div
            className="
              mx-auto
              w-full
              max-w-7xl
              px-4
              pb-8
              sm:px-6
              lg:px-8
            "
          >
            <div
            >
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
