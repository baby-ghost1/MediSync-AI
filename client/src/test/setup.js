import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// Deterministic in-memory localStorage (Node's experimental global can
// shadow jsdom's implementation and be unavailable without a flag).
const memoryStore = new Map();
const memoryStorage = {
  getItem: (key) => (memoryStore.has(key) ? memoryStore.get(key) : null),
  setItem: (key, value) => memoryStore.set(key, String(value)),
  removeItem: (key) => memoryStore.delete(key),
  clear: () => memoryStore.clear(),
  key: (index) => [...memoryStore.keys()][index] ?? null,
  get length() {
    return memoryStore.size;
  },
};
Object.defineProperty(window, "localStorage", { value: memoryStorage, writable: true });
Object.defineProperty(globalThis, "localStorage", { value: memoryStorage, writable: true });

afterEach(() => {
  cleanup();
  try {
    window.localStorage?.clear();
  } catch {
    // ignore environments without storage
  }
  vi.clearAllMocks();
});

// jsdom does not implement matchMedia (used by theme components)
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});
