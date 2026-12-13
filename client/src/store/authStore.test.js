import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/services/auth.service", () => ({
  default: {
    login: vi.fn(),
    register: vi.fn(),
    me: vi.fn(),
    refreshToken: vi.fn(),
    logout: vi.fn(),
  },
}));

vi.mock("@/api/axios", () => ({
  setAccessToken: vi.fn(),
  clearPersistedAuth: vi.fn(),
  getAccessToken: vi.fn(),
}));

import authService from "@/services/auth.service";
import { setAccessToken, clearPersistedAuth } from "@/api/axios";
import useAuthStore from "@/store/authStore";

const resetStore = () =>
  useAuthStore.setState({
    user: null,
    token: null,
    isAuthenticated: false,
    loading: false,
  });

describe("authStore", () => {
  beforeEach(() => {
    resetStore();
  });

  describe("login", () => {
    it("stores user and keeps token in memory on success", async () => {
      const user = { _id: "u1", email: "a@b.com", role: "patient" };
      authService.login.mockResolvedValue({ token: "access-token", user });

      const result = await useAuthStore.getState().login({
        email: "a@b.com",
        password: "secret",
      });

      expect(result).toEqual({ success: true });
      const state = useAuthStore.getState();
      expect(state.user).toEqual(user);
      expect(state.token).toBe("access-token");
      expect(state.isAuthenticated).toBe(true);
      expect(setAccessToken).toHaveBeenCalledWith("access-token");
    });

    it("returns an error message on failure", async () => {
      authService.login.mockRejectedValue({
        response: { data: { message: "Invalid email or password." } },
      });

      const result = await useAuthStore.getState().login({
        email: "a@b.com",
        password: "wrong",
      });

      expect(result).toEqual({ success: false, message: "Invalid email or password." });
      expect(useAuthStore.getState().isAuthenticated).toBe(false);
    });
  });

  describe("logout", () => {
    it("clears state and access token", () => {
      useAuthStore.setState({
        user: { _id: "u1" },
        token: "t",
        isAuthenticated: true,
      });

      useAuthStore.getState().logout(false);

      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.token).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(setAccessToken).toHaveBeenCalledWith(null);
      expect(clearPersistedAuth).toHaveBeenCalled();
    });
  });

  describe("initializeAuth", () => {
    it("refreshes profile when a cached user exists", async () => {
      useAuthStore.setState({ user: { _id: "u1" } });
      authService.me.mockResolvedValue({ data: { _id: "u1", role: "doctor" } });

      await useAuthStore.getState().initializeAuth();

      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(true);
      expect(state.user.role).toBe("doctor");
      expect(state.loading).toBe(false);
    });

    it("logs out when profile fetch fails", async () => {
      useAuthStore.setState({ user: { _id: "u1" }, isAuthenticated: true });
      authService.me.mockRejectedValue(new Error("401"));

      await useAuthStore.getState().initializeAuth();

      expect(useAuthStore.getState().isAuthenticated).toBe(false);
    });

    it("finishes loading when no cached user exists", async () => {
      await useAuthStore.getState().initializeAuth();
      expect(useAuthStore.getState().loading).toBe(false);
    });
  });

  describe("updateUser", () => {
    it("merges partial user data", () => {
      useAuthStore.setState({ user: { _id: "u1", firstName: "A" } });

      useAuthStore.getState().updateUser({ firstName: "B", lastName: "C" });

      expect(useAuthStore.getState().user).toEqual({
        _id: "u1",
        firstName: "B",
        lastName: "C",
      });
    });
  });
});
