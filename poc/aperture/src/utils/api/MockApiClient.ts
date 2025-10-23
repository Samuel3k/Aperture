import { info } from "@tauri-apps/plugin-log";
import { FileSystemNode, FileUpdatePayload } from "../../types/FileSystem";
import { Project } from "../../types/Project";
import { Session, SessionState } from "../../types/Session";
import { ApiClient } from "./ApiClient";
import { emit } from "@tauri-apps/api/event";

/**
 * A mock implementation of the ApiClient interface for testing and development.
 *
 * This class simulates the behavior of the TauriClient without making any actual
 * IPC calls to the Rust backend. All methods return successfully resolved Promises,
 * logging their execution to the console.
 */
export class MockApiClient implements ApiClient {
  constructor() {
    console.log(
      "%c--- Using Mock API Client ---",
      "color: #f0ad4e; font-weight: bold; font-size: 14px;"
    );
  }

  public async login(email: string, password: string): Promise<any> {
    info("[MockApiClient] login called with:" + { email, password });
    return Promise.resolve({ success: true, message: "Mock login successful" });
  }

  public async logout(): Promise<any> {
    info("[MockApiClient] logout called");
    return Promise.resolve();
  }

  public async register(email: string, password: string): Promise<any> {
    info("[MockApiClient] register called with:" + { email, password });
    return Promise.resolve({
      success: true,
      message: "Mock registration successful",
    });
  }

  public async commitConfig(): Promise<any> {
    info("[MockApiClient] commitConfig called");
    return Promise.resolve();
  }

  public async readConfig(fileName: string): Promise<string> {
    info("[MockApiClient] readConfig called with: " + fileName);
    return Promise.resolve(
      "This is the mock content of the configuration file."
    );
  }

  public async updateConfigString(_content: string): Promise<any> {
    info("[MockApiClient] updateConfigString called");
    return Promise.resolve();
  }

  public async validateConfig(): Promise<any> {
    info("[MockApiClient] validateConfig called");
    return Promise.resolve();
  }

  public endConfigSession(): void {
    info("[MockApiClient] endConfigSession called");
  }

  public async createDefaultConfig(filePath: string): Promise<void> {
    info("[MockApiClient] createDefaultConfig called with: " + filePath);
    return Promise.resolve();
  }

  public async fetchSessions(): Promise<void> {
    info("[MockApiClient] fetchSessions called");
    const mockSessions: Session[] = [
      {
        id: 0n,
        name: "Mock Session 1",
        state: SessionState.Abandoned,
      },
      {
        id: 1n,
        name: "Session 2",
        state: SessionState.Unborn,
      },{
        id: 2n,
        name: "Session 3",
        state: SessionState.Unborn,
      },{
        id: 3n,
        name: "Session 4",
        state: SessionState.Unborn,
      },
    ];
    const mockSessionsSerialized = mockSessions.map(s => ({
      ...s,
      id: s.id.toString(),
    }));
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await emit("available", JSON.stringify(mockSessionsSerialized));

    return Promise.resolve();
  }

  public async createSession(_name: string, sessionConfig: string): Promise<void> {
    console.log("[MockApiClient] createSession called with:", sessionConfig);
    return Promise.resolve();
  }

  public async deleteSession(id: bigint): Promise<void> {
    console.log("[MockApiClient] deleteSession called with:", id);
    return Promise.resolve();
  }

  public async connectToSession(id: bigint): Promise<void> {
    console.log("[MockApiClient] attchSession called with:", id);
    return Promise.resolve();
  }

  public async hoverWord(hoveredWord: string): Promise<string> {
    console.log("[MockApiClient] hoverWord called with:", hoveredWord);
    return Promise.resolve(`Definition for "${hoveredWord}" from mock client.`);
  }

  public async onProjectsUpdate(
    callback: (projects: Project[]) => void
  ): Promise<() => void> {
    console.log("[MockApiClient] onProjectsUpdate called");

    const timeoutId = setTimeout(() => {
      const mockProjects: Project[] = [
        { id: 1n, name: "Mock Project 1" },
        { id: 2n, name: "Mock Project 2" },
      ];
      console.log("[MockApiClient] Simulating projects update:", mockProjects);
      callback(mockProjects);
    }, 500);

    const unlistenFn = () => {
      clearTimeout(timeoutId);
      console.log("[MockApiClient] Unsubscribed from projects updates");
    };

    // Return an unsubscribe function
    return Promise.resolve(unlistenFn);
  }

  public async createProject(projectName: string): Promise<any> {
    console.log("[MockApiClient] createProject called with:", projectName);
    return Promise.resolve();
  }

  public async deleteProject(projectId: bigint): Promise<any> {
    console.log("[MockApiClient] deleteProject called with:", projectId);
    return Promise.resolve();
  }

  public async executeCode(filePath: string): Promise<void> {
    console.log(
      `[MockApiClient] Simulating execution of code for file: ${filePath}`
    );
    return Promise.resolve();
  }

  public async onFileSystemUpdate(
    callback: (files: FileSystemNode[]) => void
  ): Promise<() => void> {
    console.log("[MockApiClient] onFileSystemUpdate called");

    const timeoutId = setTimeout(() => {
      const mockFiles: FileSystemNode[] = [
        {
          path: "src-tauri",
          name: "src-tauri",
          type: "directory",
          children: [
            {
              path: "src-tauri/Cargo.toml",
              name: "Cargo.toml",
              type: "file",
            },
          ],
        },
        {
          path: "README.md",
          name: "README.md",
          type: "file",
        },
      ];
      console.log("[MockApiClient] Simulating filesystem update:", mockFiles);
      callback(mockFiles);
    }, 500);

    const unlistenFn = () => {
      clearTimeout(timeoutId);
      console.log("[MockApiClient] Unsubscribed from filesystem updates");
    };

    // Return an unsubscribe function
    return Promise.resolve(unlistenFn);
  }

  public async createFileSystemNode(
    path: string,
    type: "file" | "directory"
  ): Promise<void> {
    console.log(`[MockApiClient] Simulating creation of ${type} at: ${path}`);
    return Promise.resolve();
  }

  public async deleteFileSystemNode(path: string): Promise<void> {
    console.log(`[MockApiClient] Simulating deletion of node at: ${path}`);
    return Promise.resolve();
  }

  public async openFile(path: string): Promise<string> {
    console.log(`[MockApiClient] Simulating opening file: ${path}`);
    return Promise.resolve("function hello() {\n  console.log('world');\n}");
  }

  public async closeFile(path: string): Promise<void> {
    console.log(`[MockApiClient] Simulating closing file: ${path}`);
    return Promise.resolve();
  }

  public async updateFileContent(update: FileUpdatePayload): Promise<void> {
    console.log("[MockApiClient] Simulating sending file update:", update);
    return Promise.resolve();
  }

  public async onFileUpdate(
    callback: (update: FileUpdatePayload) => void
  ): Promise<() => void> {
    console.log("[MockApiClient] onFileUpdate called");

    const timeoutId = setTimeout(() => {
      const mockUpdate: FileUpdatePayload = {
        type: 'add',
        path: "README.md",
        offset: 21,
        content: "\n  // This is a remote update!\n"
      };
      console.log("[MockApiClient] Simulating remote file update:", mockUpdate);
      callback(mockUpdate);
    }, 3000); // Simulate a delay

    const unlistenFn = () => {
      clearTimeout(timeoutId);
      console.log("[MockApiClient] Unsubscribed from file updates");
    };

    return Promise.resolve(unlistenFn);
  }

}
