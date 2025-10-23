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

// Mock method for CodeMirror
if (typeof window !== 'undefined') {
  Range.prototype.getBoundingClientRect = vi.fn(() => ({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    toJSON: () => ({}),
  }));

  Range.prototype.getClientRects = vi.fn(() => ({
    item: () => null,
    length: 0,
    [Symbol.iterator]: vi.fn(),
  }));
}

/// Apply mock to ALL tests
beforeEach(() => {
  vi.stubGlobal("localStorage", createLocalStorageMock());
});
