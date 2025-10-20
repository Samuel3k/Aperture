import { ApiClient } from "./ApiClient";
import { MockApiClient } from "./MockApiClient";
import { TauriClient } from "./TauriClient";
import { WebApiClient } from "./WebApiClient";

declare global {
  interface Window {
    __TAURI__?: unknown;
  }
}

/**
 * Checks if the application is currently running in a Tauri native window.
 * The `__TAURI__` property is injected into the window object by the Tauri runtime.
 * @returns {boolean} True if in Tauri, false otherwise.
 */
const isTauri = (): boolean => {
  return "__TAURI_INTERNALS__" in window;
};

/**
 * The single, shared instance of the API client for the entire application.
 *
 * This factory function immediately determines the execution environment (Tauri or Web)
 * and instantiates the appropriate client class. The rest of the application
 * can import this `apiClient` instance without needing to know the underlying details.
 */
let apiClient: ApiClient;

if (import.meta.env.VITE_APP_MODE === "test") {
  apiClient = new MockApiClient();
} else {
  apiClient = isTauri() ? new TauriClient() : new WebApiClient("aperture.api");
}

// Export the singleton instance as the default export.
export default apiClient;
