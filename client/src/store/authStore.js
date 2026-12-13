import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import authService from "@/services/auth.service";
import { setAccessToken, clearPersistedAuth } from "@/api/axios";

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: true,
};

const useAuthStore = create(
  persist(
    (set, get) => ({
      ...initialState,

      initializeAuth: async () => {
        try {
          const cachedUser = get().user;
          if (!cachedUser) {
            set({ loading: false });
            return;
          }
          // Access token is not persisted; the axios interceptor will
          // transparently refresh it using the httpOnly cookie if needed.
          const response = await authService.me();
          const profile = response?.data || response;

          let token = get().token;
          if (!token) {
            // Ensure the in-memory token exists for non-axios consumers
            // (e.g. socket.io auth) even when the cookie session is valid.
            try {
              const refreshed = await authService.refreshToken();
              token = refreshed?.token || null;
              if (token) setAccessToken(token);
            } catch {
              // Socket will reconnect once a token becomes available.
            }
          }

          set({
            user: profile,
            token,
            isAuthenticated: true,
            loading: false,
          });
        } catch {
          get().logout(false);
        } finally {
          set((state) => {
            if (state.loading) return { loading: false };
            return {};
          });
        }
      },

      login: async (credentials) => {
        try {
          const response = await authService.login(credentials);
          const { token, user } = response;

          // Access token kept in memory only; refresh token is an httpOnly cookie
          setAccessToken(token);
          set({ user, token, isAuthenticated: true });
          return { success: true };
        } catch (error) {
          return {
            success: false,
            message: error.response?.data?.message || error.message,
          };
        }
      },

      register: async (payload) => {
        try {
          const response = await authService.register(payload);
          return { success: true, data: response };
        } catch (error) {
          return {
            success: false,
            message: error.response?.data?.message || error.message,
          };
        }
      },

      logout: (redirect = true) => {
        try {
          authService.logout();
        } catch {
          // ignore network errors on logout
        }
        setAccessToken(null);
        clearPersistedAuth();
        set({ user: null, token: null, isAuthenticated: false, loading: false });
        if (redirect && window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
      },

      refreshProfile: async () => {
        try {
          const response = await authService.me();
          const profile = response?.data || response;
          set({ user: profile });
          return profile;
        } catch (error) {
          console.error(error);
        }
      },

      updateUser: (data) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...data } : null,
        }));
      },

      setAuth: (authState) => {
        if (authState.token) setAccessToken(authState.token);
        set({
          user: authState.user,
          token: authState.token,
          isAuthenticated: authState.isAuthenticated,
          loading: false,
        });
      },

      setLoading: (loading) => set({ loading }),

      resetAuth: () => set({ ...initialState, loading: false }),
    }),
    {
      name: "medisync-auth",
      storage: createJSONStorage(() => localStorage),
      // Only cache the profile; never persist tokens to localStorage
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export const useAuth = () => {
  const store = useAuthStore();
  return {
    ...store,
    isPatient: store.user?.role === "patient",
    isDoctor: store.user?.role === "doctor",
    isAdmin: store.user?.role === "admin",
  };
};

export default useAuthStore;
