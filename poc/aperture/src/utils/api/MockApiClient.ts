import { emit } from "@tauri-apps/api/event";
import { info } from "@tauri-apps/plugin-log";

import { FileSystemNode, FileUpdatePayload } from "../../types/FileSystem";
import { Project } from "../../types/Project";
import { Session, SessionConfig, SessionStatus } from "../../types/Session";
import { ApiClient } from "./ApiClient";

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

  public async connect(): Promise<void> {
    console.log("[MockApiClient] connect called.");
    return Promise.resolve();
  }

  public async login(): Promise<void> {
    console.log("[MockApiClient] login called.");
    return Promise.resolve();
  }

  public async logout(): Promise<void> {
    console.log("[MockApiClient] logout called");
    return Promise.resolve();
  }

  public async detectConfig(): Promise<string> {
    console.log("[MockApiClient] detectConfig");
    return Promise.resolve("this/is/my/config.toml");
  }

  public async readConfig(fileName: string): Promise<string> {
    console.log("[MockApiClient] readConfig called with:", fileName);
    return Promise.resolve(
      "This is the mock content of the configuration file."
    );
  }

  public async createDefaultConfig(filePath: string): Promise<void> {
    console.log("[MockApiClient] createDefaultConfig called with:", filePath);
    return Promise.resolve();
  }

  public async updateConfigString(content: string): Promise<void> {
    console.log("[MockApiClient] updateConfigString called with", content);
    return Promise.resolve();
  }

  public async validateConfig(): Promise<void> {
    console.log("[MockApiClient] validateConfig called");
    return Promise.resolve();
  }

  public async commitConfig(): Promise<void> {
    console.log("[MockApiClient] commitConfig called");
    return Promise.resolve();
  }

  public endConfigSession(): void {
    console.log("[MockApiClient] endConfigSession called");
  }

  public async fetchSessions(project: bigint): Promise<Session[]> {
    console.log("[MockApiClient] fetchSessions called with:", project);

    const config = {
      name: "Config",
      owner: 2n,
      maxRam: 5000,
      image: "ubuntu:latest",
    };

    const sessions = [
      {
        id: 1n,
        activeUsers: 3,
        ownerName: "Owner 1",
        status: SessionStatus.Unborn,
        config: config,
      },
      {
        id: 2n,
        activeUsers: 2,
        ownerName: "Owner 2",
        status: SessionStatus.Running,
        config: config,
      },
      {
        id: 3n,
        activeUsers: 1,
        ownerName: "Owner 3",
        status: SessionStatus.Abandoned,
        config: config,
      },
    ];

    return Promise.resolve(sessions);
  }
  public async createSession(session: SessionConfig): Promise<void> {
    console.log("[MockApiClient] createSession called with:", session);
    return Promise.resolve();
  }

  public async requestsProjects(): Promise<void> {
    console.log("[MockApiClient] requestsProjects called.");
    return Promise.resolve();
  }

  public async onProjectsUpdate(
    callback: (projects: Project[]) => void
  ): Promise<() => void> {
    console.log("[MockApiClient] onProjectsUpdate called");

    const timeoutId = setTimeout(() => {
      const mockProjects: Project[] = [
        {
          id: 1n, name: "Mock Project 1",
          owner: "",
          members: [],
          issues: [],
          sessions: []
        },
        {
          id: 2n, name: "Mock Project 2",
          owner: "",
          members: [],
          issues: [],
          sessions: []
        },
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

  public async createProject(projectName: string): Promise<void> {
    console.log("[MockApiClient] createProject called with:", projectName);
    return Promise.resolve();
  }

  public async deleteProject(projectId: bigint): Promise<void> {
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

  public async openFile(path: string): Promise<void> {
    console.log(`[MockApiClient] Simulating opening file: ${path}`);
    return Promise.resolve();
  }

  public async closeFile(path: string): Promise<void> {
    console.log(`[MockApiClient] Simulating closing file: ${path}`);
    return Promise.resolve();
  }

  public async syncFile(path: string): Promise<string> {
    console.log(`[MockApiClient] Simulating syncing file: ${path}`);
    return Promise.resolve("function hello() {\n  console.log('world');\n}");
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
        type: "add",
        path: "README.md",
        offset: 21,
        content: "\n  // This is a remote update!\n",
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

  public async executeCommand(command: string): Promise<any> {
      info("[MockApiClient] executeCommand called with: " + command);
      emit("terminalout", "This is your execution results\n");
  }

  public async hoverWord(path: string, hoveredWord: string): Promise<string> {
    console.log("[MockApiClient] hoverWord called with:", path, hoveredWord);
    return Promise.resolve(`Definition for "${hoveredWord}" from mock client.`);
  }
}
