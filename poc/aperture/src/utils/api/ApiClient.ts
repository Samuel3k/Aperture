import { FileSystemNode, FileUpdatePayload } from "../../types/FileSystem";
import { Project } from "../../types/Project";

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
   * Logs out the currently authenticated user.
   * @returns {Promise<any>} A promise that resolves when the user is successfully logged out.
   */
  logout(): Promise<any>;

  /**
   * Creates a new user account on the server.
   * @param {string} email - The email for the new account.
   * @param {string} password - The password for the new account.
   * @returns {Promise<any>} A promise that resolves with the new user's data on successful registration.
   */
  register(email: string, password: string): Promise<any>;

  /**
   * Saves the client config that is currently being edited
   * @returns {Promise<any>} - A promise that resolves with either a success or error after attempting to write file
   */
  commitConfig(): Promise<any>;

  /**
   * Retrieve client config and start a config editing session
   * @param {string} fileName - The name of the config file to read
   * @returns {Promise<string>} - The content of the config file
   */
  readConfig(fileName: string): Promise<string>;

  /**
   * Update the content of the config that is currently being edited
   * @param {string} content - This will be the new content of the config
   * @returns {Promise<any>} - Promise that resolves in success after writing or in error if not editing anything
   */
  updateConfigString(content: string): Promise<any>;

  /**
   * Validate that the config currently being edited is valid
   * @returns {Promise<any>} - Promise that resolves in success or in error if the config is invalid
   */
  validateConfig(): Promise<any>;

  /**
   * Ends the current client config editing session
   */
  endConfigSession(): void;

  /**
   * Create a default config
   * @param {string} filePath - The path where the default config should be created
   * @returns {Promise<any>} - Promise that resolves in success or in error if config cannot be written
   */
  createDefaultConfig(filePath: string): Promise<void>;

  /**
   * Fetch sessions from the server (for the current user)
   * @returns {Promise<void>} - All the session for this project
   */
  fetchSessions(): Promise<void>;

  /**
   * Create session on server and connect to it
   * @param {string} name - Name for the new session
   * @param {string} sessionConfig - Config for the session that should be created
   * @returns {Promise<void>} - Promise that resolves in success or in error if session can't be created
   */
  createSession(name: string, sessionConfig: string): Promise<void>;

  /**
   * Delete and existing session
   * @param {bigint} id - The ID of the session that will be deleted
   * @returns {Promise<void>} - Promise that resolves in success or in error if session can't be deleted
   */
  deleteSession(id: bigint): Promise<void>;

  /**
   * Attach to an existing session
   * @param {bigint} id - ID of the session to attach to
   * @returns {Promise<void>} - Promise that resolves in success or in error if session can't be attached
   */
  connectToSession(id: bigint): Promise<void>;

  /** Send a request for a hoevered word.
   * @param hoveredWord - The word that was hovered.
   * @returns - Promise that resolves in success or in error if LSP handled the request
   */
  hoverWord(hoveredWord: string): Promise<string>;

  /**
   * When the client receives a message that the list of projects has been updated,
   * call the provided callback with the new list of projects.
   * @param callback - The function to call when projects are updated.
   */
  onProjectsUpdate(
    callback: (projects: Project[]) => void
  ): Promise<() => void>;

  /**
   * Send a request to create a new project.
   * @param projectName - The name of the new project.
   */
  createProject(projectName: string): Promise<any>;

  /**
   * Send a request to delete a project.
   * @param projectId - The id of the project.
   */
  deleteProject(projectId: bigint): Promise<any>;

  /**
   * Executes the code in the specified file.
   * @param filePath - The full path of the file to execute.
   */
  executeCode(filePath: string): Promise<void>;

  /**
   * When the client receives a message that the list of files has been updated,
   * call the provided callback with the new list of files.
   * @param callback - The function to call when files are updated.
   */
  onFileSystemUpdate(
    callback: (files: FileSystemNode[]) => void
  ): Promise<() => void>;

  /**
   * Creates a new file or directory at the specified path.
   * @param path - The full path where the new node should be created.
   * @param type - The type of the node to create ('file' or 'directory').
   */
  createFileSystemNode(path: string, type: "file" | "directory"): Promise<void>;

  /**
   * Deletes a file or directory at the specified path.
   * @param path - The full path of the node to delete.
   */
  deleteFileSystemNode(path: string): Promise<void>;

  /**
   * Notifies the backend to load a file into memory and returns its content.
   * @param path - The full path of the file to open.
   * @returns The full content of the file.
   */
  openFile(path: string): Promise<string>;

  /**
   * Notifies the backend that a file is no longer active.
   * @param path - The full path of the file to close.
   */
  closeFile(path: string): Promise<void>;

  /**
   * Sends an incremental update for a file's content to the backend.
   * @param update - The change to apply (either an add or remove operation).
   */
  updateFileContent(update: FileUpdatePayload): Promise<void>;

  /**
   * Listens for incoming incremental updates for any open file.
   * @param callback - The function to call when a file's content is updated from the backend.
   * @returns A promise that resolves to an "unlisten" function.
   */
  onFileUpdate(
    callback: (update: FileUpdatePayload) => void
  ): Promise<() => void>;
}

//TODO: Update types for responses
