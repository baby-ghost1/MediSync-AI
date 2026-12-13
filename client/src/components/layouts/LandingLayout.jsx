import { Outlet } from "react-router-dom";

import Navbar from "@/components/layouts/Navbar";
import Footer from "@/components/layouts/Footer";

const LandingLayout = () => {
  return (
    <div className="min-h-dvh bg-[var(--background)] text-[var(--foreground)] flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default LandingLayout;
