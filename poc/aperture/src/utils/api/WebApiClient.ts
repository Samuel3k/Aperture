import { FileSystemNode, FileUpdatePayload } from "../../types/FileSystem";
import { Project } from "../../types/Project";
import { Session } from "../../types/Session";
import { ApiClient } from "./ApiClient";

/**
 * Implements the ApiClient interface for the standard web browser environment.
 *
 * All methods in this class are responsible for making direct network requests
 * (e.g., using `fetch`) to the remote server's API endpoints. This client
 * will be used when the application is deployed as a website.
 */
export class WebApiClient implements ApiClient {
  // @ts-expect-error TODO: Use base URL from config
  private baseUrl: string;

  constructor(baseUrl: string = "https://api.aperture.dev") {
    this.baseUrl = baseUrl;
  }

  public async connect(): Promise<void> {}
  public async login(): Promise<void> {}
  public async logout(): Promise<void> {}

  public async setClientConfig(_fileName: string): Promise<void> {}
  public async detectConfig(): Promise<string> {
    throw new Error("Not implemented");
  }
  public async readConfig(_fileName: string): Promise<string> {
    return new Promise(() => {});
  }
  public async createDefaultConfig(_filePath: string): Promise<void> {}
  public async updateConfigString(_content: string): Promise<void> {}
  public async validateConfig(): Promise<void> {}
  public async commitConfig(): Promise<void> {}
  public endConfigSession(): void {}

  public async fetchSessions(_project: string): Promise<void> {
    throw new Error("Not implemented");
  }
  public async createSession(_name: string, _config: string, _project: string): Promise<void> {
    throw new Error("Not implemented");
  }
  public async deleteSession(_id: bigint): Promise<void> {
    throw new Error("Not implemented");
  }
  public async connectToSession(_id: bigint): Promise<void> {
    throw new Error("Not implemented");
  }
  public async disconnectFromSession(): Promise<void> {}

  public async executeCommand(_command: string): Promise<any> {
      throw new Error("unimplemented")
  }
  public async requestProjects(): Promise<void> {}
  public async onProjectsUpdate(
    _callback: (projects: Project[]) => void
  ): Promise<() => void> {
    return new Promise(() => {});
  }
  public async onSessionsUpdate(
    _callback: (sessions: Session[]) => void
  ): Promise<() => void> {
    return new Promise(() => {});
  }
  public async fetchUsers(): Promise<void> {
    throw new Error("unimplemented");
  }
  public async onUpdateUsers(_callback: (users: string[]) => void): Promise<() => void> {
    throw new Error("unimplemented");
  }
  public async createProject(_projectName: string, _members: string[]): Promise<void> {}
  public async deleteProject(_projectId: string): Promise<void> {}

  public async executeCode(_filePath: string): Promise<void> {}
  public async syncFileSystem(): Promise<FileSystemNode[]> {
    throw new Error("unimplemented");
  }
  public async onFileSystemUpdate(
    _callback: (files: FileSystemNode[]) => void
  ): Promise<() => void> {
    return new Promise(() => {});
  }
  public async createFileSystemNode(
    _path: string,
    _type: "file" | "directory"
  ): Promise<void> {}
  public async deleteFileSystemNode(_path: string): Promise<void> {}
  public async openFile(_path: string): Promise<void> {}
  public async closeFile(_path: string): Promise<void> {}
  public async syncFile(_path: string): Promise<string> {
    return Promise.resolve("");
  }

  public async updateFileContent(_update: FileUpdatePayload): Promise<void> {}
  public async onFileUpdate(
    _callback: (update: FileUpdatePayload) => void
  ): Promise<() => void> {
    return Promise.resolve(() => {});
  }
  public async hoverWord(
    _path: string,
    _line: number,
    _character: number
  ): Promise<unknown> {
    return new Promise(() => {});
  }
}

// TODO: Update types for responses.
// TODO: Maybe use axios interceptors to always have API base URL and auth headers?
