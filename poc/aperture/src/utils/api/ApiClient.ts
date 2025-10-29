import { FileSystemNode, FileUpdatePayload } from "../../types/FileSystem";
import { Project } from "../../types/Project";
import { Session } from "../../types/Session";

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
   * Connects the current client to the server.
   * @returns {Promise<void>} A promise that resolves when the client is successfully connected.
   */
  connect(): Promise<void>;

  /**
   * Authenticates a user with the server using their credentials.
   * @returns {Promise<void>} A promise that resolves when the user is successfully authenticated.
   */
  login(): Promise<void>;

  /**
   * Logs out the currently authenticated user.
   * @returns {Promise<void>} A promise that resolves when the user is successfully logged out.
   */
  logout(): Promise<void>;

  /**
   * Set the config which will be used to connect the client to the server.
   * @param {string} fileName - The name of the config file to used.
   * @returns {Promise<void>} A promise that resolves when the config is successfully set.
   */
  setClientConfig(fileName: string): Promise<void>;

  /**
   * Sends a request to check if a config file was automatically detected.
   * @returns {Promise<string>} - The path for the detected config file.
   */
  detectConfig(): Promise<string>;

  /**
   * Retrieve client config and start a config editing session
   * @param {string} fileName - The name of the config file to read
   * @returns {Promise<string>} - The content of the config file
   */
  readConfig(fileName: string): Promise<string>;

  /**
   * Create a default config
   * @param {string} filePath - The path where the default config should be created
   * @returns {Promise<any>} - Promise that resolves in success or in error if config cannot be written
   */
  createDefaultConfig(filePath: string): Promise<void>;

  /**
   * Update the content of the config that is currently being edited
   * @param {string} content - This will be the new content of the config
   * @returns {Promise<any>} - Promise that resolves in success after writing or in error if not editing anything
   */
  updateConfigString(content: string): Promise<void>;

  /**
   * Validate that the config currently being edited is valid
   * @returns {Promise<any>} - Promise that resolves in success or in error if the config is invalid
   */
  validateConfig(): Promise<void>;

  /**
   * Saves the client config that is currently being edited
   * @returns {Promise<any>} - A promise that resolves with either a success or error after attempting to write file
   */
  commitConfig(): Promise<void>;

  /**
   * Ends the current client config editing session
   */
  endConfigSession(): void;

  /**
   * Fetch sessions from the server (for the current user)
   * @param {string} project - from which project to fetch sessions
   * @returns {Promise<Session[]>} - All the session for this project
   */
  fetchSessions(project: string): Promise<void>;

  /**
   * Create session on server and connect to it
   * @param {string} name - Name for the new session
   * @param {string} sessionConfig - Config for the session that should be created
   * @param {string} project - which project is this session in
   * @returns {Promise<void>} - Promise that resolves in success or in error if session can't be created
   */
  createSession(
    name: string,
    sessionConfig: string,
    project: string
  ): Promise<void>;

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

  /**
   * Detach from the current session.
   * @returns {Promise<void>} - Promise that resolves in success or in error if client can't detach.
   */
  disconnectFromSession(): Promise<void>;

  /** Initiate a request for the available projects.
   * @returns - Always resolves in succecss.
   */
  requestProjects(): Promise<void>;

  /**
   * Executes a command in the session
   * @param command - The command string to be executed.
   * @returns - Promise that resolves in success or in error if command could not be submitted
   */
  executeCommand(command: string): Promise<any>;

  /**
   * When the client receives a message that the list of projects has been updated,
   * call the provided callback with the new list of projects.
   * @param callback - The function to call when projects are updated.
   */
  onProjectsUpdate(
    callback: (projects: Project[]) => void
  ): Promise<() => void>;

  /**
   * When the client receives a message that the list of sessions has been updated,
   * call the provided callback with the new list of projects.
   * @param callback - The function to call when projects are updated.
   */
  onSessionsUpdate(
    callback: (sessions: Session[]) => void
  ): Promise<() => void>;

  /**
   * Initate a request to fetch all users registered on the server.
   */
  fetchUsers(): Promise<void>;

  /** Listen for users.
   * @returns The string of users.
   */
  onUpdateUsers(callback: (users: string[]) => void): Promise<() => void>;

  /**
   * Send a request to create a new project.
   * @param projectName - The name of the new project.
   */
  createProject(projectName: string, members: string[]): Promise<void>;

  /**
   * Send a request to delete a project.
   * @param projectId - The id of the project.
   */
  deleteProject(projectId: string): Promise<void>;

  /**
   * Executes the code in the specified file.
   * @param filePath - The full path of the file to execute.
   */
  executeCode(filePath: string): Promise<void>;

  /**
   * Fetches the filesystem from the session.
   * @returns The filesystem from the root of the project, i.e. all files under the root of the project.
   */
  syncFileSystem(): Promise<FileSystemNode[]>;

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
   * @param name - The name of the file or directory.
   */
  deleteFileSystemNode(path: string): Promise<void>;

  /**
   * Notifies the backend to load a file into memory.
   * @param path - The full path of the file to open.
   */
  openFile(path: string): Promise<void>;

  /**
   * Notifies the backend that a file is no longer active.
   * @param path - The full path of the file to close.
   */
  closeFile(path: string): Promise<void>;

  /**
   * Fetches the content of a file.
   * @param path - The full path of the file.
   * @returns The full content of the file.
   */
  syncFile(path: string): Promise<string>;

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

  /** Send a request for a hovered word.
   * @param path - the active file.
   * @param line - the line number.
   * @param character - the column number / position of character.
   * @returns - Promise that resolves in success or in error if LSP handled the request
   */
  hoverWord(path: string, line: number, character: number): Promise<unknown>;
}

//TODO: Update types for responses
