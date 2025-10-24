import { FileSystemNode, FileUpdatePayload } from "../../types/FileSystem";
import { Project } from "../../types/Project";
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

  public async login(_email: string, _password: string): Promise<any> {
    // const response = await fetch(`${this.baseUrl}/auth/login`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ email, password }),
    // });
    // return response.json();
  }

  public async logout(): Promise<any> {}

  public async register(_email: string, _password: string): Promise<any> {
    // This would use the `fetch` API to make a POST request to the
    // server's registration endpoint.
  }

  public async validateConfig(): Promise<any> {}
  public async commitConfig(): Promise<any> {}
  public async readConfig(_fileName: string): Promise<string> {
    return new Promise(() => {});
  }
  public endConfigSession(): void {}
  public async updateConfigString(_content: string): Promise<any> {}
  public async createDefaultConfig(_filePath: string): Promise<void> {}
  public async fetchSessions(): Promise<any> {
    throw new Error("Not implemented");
  }
  public async createSession(_name: string, _config: string): Promise<void> {
    throw new Error("Not implemented");
  }
  public async deleteSession(_id: bigint): Promise<void> {
    throw new Error("Not implemented");
  }
  public async connectToSession(_id: bigint): Promise<void> {
    throw new Error("Not implemented");
  }

  public async hoverWord(_hoveredWord: string): Promise<string> {
    return new Promise(() => {});
  }
  public async onProjectsUpdate(
    _callback: (projects: Project[]) => void
  ): Promise<() => void> {
    return new Promise(() => {});
  }
  public async createProject(_projectName: string): Promise<any> {}
  public async deleteProject(_projectId: bigint): Promise<any> {}
  public async executeCode(_filePath: string): Promise<void> {}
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
  public async openFile(path: string): Promise<string> {
    return Promise.resolve(path);
  }
  public async closeFile(_path: string): Promise<void> {}
  public async updateFileContent(_update: FileUpdatePayload): Promise<void> {}
  public async onFileUpdate(
    _callback: (update: FileUpdatePayload) => void
  ): Promise<() => void> {
    return Promise.resolve(() => {});
  }

}

// TODO: Update types for responses.
// TODO: Maybe use axios interceptors to always have API base URL and auth headers?
