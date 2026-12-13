import axios from "axios";

const STORAGE_KEY = "medisync-auth";

/* Tokens are no longer persisted in localStorage:
   - access token lives in memory (zustand store)
   - refresh token lives in an httpOnly cookie set by the server
   Only the user profile is cached for a fast first paint. */

export const clearPersistedAuth = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
};

// In-memory access token, shared with the auth store
let accessToken = null;

export const setAccessToken = (token) => {
  accessToken = token;
};

export const getAccessToken = () => accessToken;

const API = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api",

  timeout: 30000,

  headers: {
    "Content-Type":
      "application/json",
  },

  withCredentials: true,
});

const REFRESH_URL =
  `${
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api"
  }/auth/refresh-token`;

/* =====================================
      Request Interceptor
=================================== */

API.interceptors.request.use(
  (config) => {
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  },

  (error) =>
    Promise.reject(error)
);

/* =====================================
      Response Interceptor
=================================== */

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

API.interceptors.response.use(

  (response) => response,

  async (error) => {

    const originalRequest =
      error.config;

    if (
      error.response?.status ===
        401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/refresh-token") &&
      !originalRequest.url?.includes("/auth/login")
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return API(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Refresh token is sent automatically via the httpOnly cookie
        const response =
          await axios.post(
            REFRESH_URL,
            {},
            { withCredentials: true }
          );

        const {
          token,
        } = response.data?.data || response.data;

        if (!token) {
          throw new Error("No token in refresh response");
        }

        setAccessToken(token);

        // Keep the zustand auth store in sync (dynamic import avoids a
        // static circular dependency between axios and the store).
        try {
          const { default: useAuthStore } = await import("@/store/authStore");
          useAuthStore.setState({ token });
        } catch {
          // ignore
        }

        originalRequest.headers.Authorization =
          `Bearer ${token}`;

        processQueue(null, token);

        return API(
          originalRequest
        );

      } catch (err) {

        processQueue(err, null);

        setAccessToken(null);
        clearPersistedAuth();

        if (
          window.location.pathname !==
          "/login"
        ) {
          window.location.href =
            "/login";
        }

        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default API;
