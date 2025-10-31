import { emit } from "@tauri-apps/api/event";
import { info } from "@tauri-apps/plugin-log";

import { FileSystemNode, FileUpdatePayload } from "../../types/FileSystem";
import { Project } from "../../types/Project";
import { Session, SessionState } from "../../types/Session";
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

  public async login(): Promise<void> {
    info("[MockApiClient] login called.");
    return Promise.resolve();
  }

  public async logout(): Promise<any> {
    info("[MockApiClient] logout called");
    return Promise.resolve();
  }

  public async commitConfig(): Promise<any> {
    info("[MockApiClient] commitConfig called");
    return Promise.resolve();
  }

  public async connect(): Promise<void> {
    console.log("[MockApiClient] connect called.");
    return Promise.resolve();
  }

  public async setClientConfig(fileName: string): Promise<void> {
    console.log("[MockApiClient] setClientConfig called with " + fileName);
    return Promise.resolve();
  }

  public async detectConfig(): Promise<string> {
    console.log("[MockApiClient] detectConfig");
    return Promise.resolve("this/is/my/config.toml");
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

  public async createDefaultConfig(filePath: string): Promise<void> {
    console.log("[MockApiClient] createDefaultConfig called with:", filePath);
    return Promise.resolve();
  }

  public endConfigSession(): void {
    info("[MockApiClient] endConfigSession called");
  }

  public async fetchSessions(project: string): Promise<any> {
    console.log("[MockApiClient] fetchSessions called with:", project);

    // const config = {
    //   name: "Config",
    //   owner: 2n,
    //   maxRam: 5000,
    //   image: "ubuntu:latest",
    // };

    const mockSessions = [
      {
        id: 1n,
        name: "Session 2",
        state: SessionState.Unborn,
      },
      {
        id: 2n,
        name: "Session 3",
        state: SessionState.Unborn,
      },
      {
        id: 3n,
        name: "Session 4",
        state: SessionState.Unborn,
      },
    ];
    const mockSessionsSerialized = mockSessions.map((s) => ({
      ...s,
      id: s.id.toString(),
    }));
    await emit("available", JSON.stringify(mockSessionsSerialized));

    return Promise.resolve();
  }

  public async createSession(
    _name: string,
    sessionConfig: string,
    _project: string
  ): Promise<void> {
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

  public async disconnectFromSession(): Promise<void> {
    console.log("[MockApiClient] disconnectFromSession called.");
    return Promise.resolve();
  }

  public async requestProjects(): Promise<void> {
    console.log("[MockApiClient] requestProjects called.");
    return Promise.resolve();
  }

  public async onProjectsUpdate(
    callback: (projects: Project[]) => void
  ): Promise<() => void> {
    console.log("[MockApiClient] onProjectsUpdate called");

    const timeoutId = setTimeout(() => {
      const mockProjects: Project[] = [
        {
          id: "1",
          name: "Mock Project 1",
          owner: "",
          members: [],
          issues: [],
          sessions: [],
        },
        {
          id: "2",
          name: "Mock Project 2",
          owner: "",
          members: [],
          issues: [],
          sessions: [],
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

  public async onSessionsUpdate(
    callback: (sessions: Session[]) => void
  ): Promise<() => void> {
    console.log("[MockApiClient] onSessionsUpdate called.");

    const timeoutId = setTimeout(() => {
      const mockSessions = [
        {
          id: 1n,
          name: "Session 1",
          state: SessionState.Unborn,
          owner: "john_lennon",
          with_access: ["john_lennon"],
        },
        {
          id: 2n,
          name: "Session 2",
          state: SessionState.Running,
          owner: "john_lennon",
          with_access: ["john_lennon", "mike_wasowski"],
        },
        {
          id: 3n,
          name: "Session 3",
          state: SessionState.Abandoned,
          owner: "mike_wasowski",
          with_access: ["mike_wasowski"],
        },
      ];
      console.log("[MockApiClient] Simulating sessions update:", mockSessions);
      callback(mockSessions);
    }, 500);

    const unlistenFn = () => {
      clearTimeout(timeoutId);
      console.log("[MockApiClient] Unsubscribed from sessions updates");
    };

    return Promise.resolve(unlistenFn);
  }

  public async fetchUsers(): Promise<void> {
    console.log("[MockApiClient] fetchUsers called.");

    return Promise.resolve();
  }
  public async onUpdateUsers(
    callback: (users: string[]) => void
  ): Promise<() => void> {
    console.log("[MockApiClient] onUpdateUsers called");

    const timeoutId = setTimeout(() => {
      const users: string[] = ["andreas", "daniel", "kiril", "samuel"];
      console.log("[MockApiClient] Simulating users list update:", users);
      callback(users);
    }, 500);

    const unlistenFn = () => {
      clearTimeout(timeoutId);
      console.log("[MockApiClient] Unsubscribed from users list updates");
    };

    // Return an unsubscribe function
    return Promise.resolve(unlistenFn);
  }

  public async createProject(
    projectName: string,
    _members: string[]
  ): Promise<void> {
    console.log("[MockApiClient] createProject called with:", projectName);
    return Promise.resolve();
  }

  public async deleteProject(projectId: string): Promise<void> {
    console.log("[MockApiClient] deleteProject called with:", projectId);
    return Promise.resolve();
  }

  public async executeCode(filePath: string): Promise<void> {
    console.log(
      `[MockApiClient] Simulating execution of code for file: ${filePath}`
    );
    return Promise.resolve();
  }

  public async syncFileSystem(): Promise<FileSystemNode[]> {
    console.log("[MockApiClient] syncFileSystem called");

    const mockFiles: FileSystemNode[] = [
      {
        path: "src-tauri",
        label: "src-tauri",
        type: "directory",
        children: [
          {
            path: "src-tauri/main.js",
            label: "main.js",
            type: "file",
          },
        ],
      },
    ];

    return Promise.resolve(mockFiles);
  }

  public async onFileSystemUpdate(
    callback: (files: FileSystemNode[]) => void
  ): Promise<() => void> {
    console.log("[MockApiClient] onFileSystemUpdate called");

    const timeoutId = setTimeout(() => {
      const mockFiles: FileSystemNode[] = [
        {
          path: "src-tauri",
          label: "src-tauri",
          type: "directory",
          children: [
            {
              path: "src-tauri/main.js",
              label: "main.js",
              type: "file",
            },
          ],
        },
        {
          path: "README.md",
          label: "README.md",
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

  public async hoverWord(
    path: string,
    line: number,
    character: number
  ): Promise<unknown> {
    console.log(
      "[MockApiClient] hoverWord called with:",
      path,
      line,
      character
    );
    return Promise.resolve(`Definition for "${character}" from mock client.`);
  }
}
