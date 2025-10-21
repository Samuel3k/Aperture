import "@testing-library/jest-dom";

import { beforeEach, vi } from "vitest";

/// --- Local Storage Mock ---
const createLocalStorageMock = () => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    clear: () => {
      store = {};
    },
    removeItem: (key: string) => {
      delete store[key];
    },
  };
};

/// Apply mock to ALL tests
beforeEach(() => {
  vi.stubGlobal("localStorage", createLocalStorageMock());
});
