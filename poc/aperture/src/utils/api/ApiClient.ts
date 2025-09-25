/**
 * Defines the contract for all API clients, ensuring a consistent
 * set of methods is available regardless of the execution environment
 * (Tauri, Web, or future platforms).
 *
 * The UI components will code against this interface, not the concrete
 * classes, to achieve platform independence.
 */
export interface ApiClient {
  /**
   * Authenticates a user with the server using their credentials.
   * @param {string} email - The user's email address.
   * @param {string} password - The user's password.
   * @returns {Promise<any>} A promise that resolves with user data and a session token on success.
   */
  login(email: string, password: string): Promise<any>;

  /**
   * Creates a new user account on the server.
   * @param {string} email - The email for the new account.
   * @param {string} password - The password for the new account.
   * @returns {Promise<any>} A promise that resolves with the new user's data on successful registration.
   */
  register(email: string, password: string): Promise<any>;
}

//TODO: Update types for responses
