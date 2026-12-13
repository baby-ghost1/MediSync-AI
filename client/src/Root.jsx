import { BrowserRouter } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";

import { Toaster } from "react-hot-toast";

import App from "./App";
import { queryClient } from "@/config/queryClient";
import { AuthProvider } from "@/context/AuthContext";
import { SocketProvider } from "@/providers/SocketProvider";
import ErrorBoundary from "@/components/common/ErrorBoundary";

function Root() {
  return (
    <ErrorBoundary showDetails>
      <BrowserRouter>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <SocketProvider>
              <App />
              <Toaster
                position="top-right"
                reverseOrder={false}
                toastOptions={{
                  duration: 3000,
                  style: {
                    borderRadius: "12px",
                    padding: "12px 16px",
                    fontSize: "14px",
                  },
                  success: {
                    iconTheme: {
                      primary: "#15803d",
                      secondary: "#ffffff",
                    },
                  },
                  error: {
                    iconTheme: {
                      primary: "#b91c1c",
                      secondary: "#ffffff",
                    },
                  },
                }}
              />
            </SocketProvider>
          </AuthProvider>
        </QueryClientProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default Root;
