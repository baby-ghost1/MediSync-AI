import { lazy, Suspense, useEffect, useState } from "react";
import AppRoutes from "@/routes/AppRoutes";

// Loaded lazily so the markdown renderer stays out of the initial bundle.
const FloatingWebsiteAssistant = lazy(() =>
  import("@/components/common/FloatingWebsiteAssistant")
);

/**
 * Mounts the chat widget only when the browser is idle, keeping it
 * completely out of the initial page load.
 */
function IdleAssistant() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(() => setReady(true), {
        timeout: 8000,
      });
      return () => window.cancelIdleCallback(id);
    }
    const timer = setTimeout(() => setReady(true), 6000);
    return () => clearTimeout(timer);
  }, []);

  if (!ready) return null;

  return (
    <Suspense fallback={null}>
      <FloatingWebsiteAssistant />
    </Suspense>
  );
}

function App() {
  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      <AppRoutes />
      <IdleAssistant />
    </div>
  );
}

export default App;