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

  /**
   * Saves a client config
   * @param {string} content - The text content that should be saved to the config file.
   * @param {string} fileName - The name of the config file to write to.
   * @returns {Promise<any>} - A promise that resolves with either a success or error after attempting to write file
   */
  saveConfig(content: string, fileName: string): Promise<any>;

  /**
   * Retrieve client config
   * @param {string} fileName - The name of the config file to read
   * @returns {Promise<string>} - The content of the config file
   */
  readConfig(fileName: string): Promise<string>;

}

//TODO: Update types for responses
