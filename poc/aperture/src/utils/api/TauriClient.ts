import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";

import { FileSystemNode, FileUpdatePayload } from "../../types/FileSystem";
import { Project } from "../../types/Project";
import { Session } from "../../types/Session";
import { ApiClient } from "./ApiClient";

// Helper methods

const getLabelFromPath = (path: string): string => {
  const parts = path.split("/").filter(Boolean);
  return parts[parts.length - 1];
};

const addLabels = (
  nodes: Omit<FileSystemNode, "label">[]
): FileSystemNode[] => {
  return (
    nodes.map((node) => {
      const labeledNode: FileSystemNode = {
        ...node,
        label: getLabelFromPath(node.path),
        children: node.children ? addLabels(node.children) : undefined,
      };
      return labeledNode;
    }) || []
  );
};

/**
 * Implements the ApiClient interface for the Tauri native desktop environment.
 *
 * All methods in this class communicate with the Rust core via Tauri's `invoke`
 * function, which is a secure and high-performance Inter-Process Communication (IPC)
 * bridge. The Rust backend is responsible for all direct network communication.
 */
export class TauriClient implements ApiClient {
  public async connect(): Promise<void> {
    invoke("connect"); // 'connect' returns the server URL, we do not use it for now.
    return;
  }

  public async login(): Promise<void> {
    return invoke("auth");
  }

  public async logout(): Promise<void> {
    return invoke("disconnect");
  }

  public async setClientConfig(fileName: string): Promise<void> {
    return invoke("set_config_path", { path: fileName });
  }

  public async detectConfig(): Promise<string> {
    return invoke("detected_config");
  }

  public async readConfig(fileName: string): Promise<string> {
    return invoke("open_config", { configPath: fileName });
  }

  public async createDefaultConfig(filePath: string): Promise<void> {
    return invoke("create_default_config", { configPath: filePath });
  }

  public async updateConfigString(content: string): Promise<void> {
    return invoke("update_config_string", { newString: content });
  }

  public async validateConfig(): Promise<void> {
    return invoke("validate_config");
  }

  public async commitConfig(): Promise<void> {
    return invoke("commit_config");
  }

  public endConfigSession(): void {
    invoke("end_config_session");
  }

  public async fetchSessions(project: string): Promise<void> {
    return invoke("available_sessions", { project });
  }

  public async createSession(
    name: string,
    sessionConfig: string,
    project: string
  ): Promise<void> {
    return invoke("create_session", { name, template: sessionConfig, project });
  }
  public async connectToSession(id: bigint): Promise<void> {
    return invoke("connect_to_session", { id });
  }
  public async disconnectFromSession(): Promise<void> {
    return invoke("detach");
  }
  public async deleteSession(id: bigint): Promise<void> {
    return invoke("delete_session", { id });
  }

  public async requestProjects(): Promise<void> {
    return invoke("request_projects");
  }

  public async onSessionsUpdate(
    callback: (sessions: Session[]) => void
  ): Promise<() => void> {
    const unlisten = await listen("sessions", (event) => {
      const sessions = JSON.parse(event.payload as string) as Session[];
      callback(sessions);
    });
    return unlisten;
  }

  public async onProjectsUpdate(
    callback: (projects: Project[]) => void
  ): Promise<() => void> {
    const unlisten = await listen("projects", (event) => {
      const projects = JSON.parse(event.payload as string) as Project[];
      callback(projects);
    });
    return unlisten;
  }

  public async fetchUsers(): Promise<void> {
    return invoke("fetch_users");
  }
  public async onUpdateUsers(
    callback: (users: string[]) => void
  ): Promise<() => void> {
    const unlisten = await listen("users", (event) => {
      const users = JSON.parse(event.payload as string) as string[];
      callback(users);
    });
    return unlisten;
  }

  public async createProject(projectName: string, members: string[]): Promise<void> {
    return invoke("create_project", { name: projectName, members: members });
  }

  public async deleteProject(projectId: string): Promise<void> {
    return invoke("delete_project", { name: projectId });
  }

  public async executeCode(filePath: string): Promise<void> {
    await invoke("execute_code", { filePath });
  }

  public async syncFileSystem(): Promise<FileSystemNode[]> {
    const files: FileSystemNode[] = addLabels([
      JSON.parse((await invoke("fs_sync")) as string),
    ]);
    const childrenOfRoot = files[0].children || [];
    return Promise.resolve(childrenOfRoot);
  }

  public async onFileSystemUpdate(
    callback: (files: FileSystemNode[]) => void
  ): Promise<() => void> {
    const unlisten = await listen("update_filesystem", (event) => {
      const files: FileSystemNode[] = addLabels([
        JSON.parse(event.payload as string),
      ]);
      const childrenOfRoot = files[0].children || [];
      callback(childrenOfRoot);
    });
    return unlisten;
  }

  public async createFileSystemNode(
    path: string,
    type: "file" | "directory"
  ): Promise<void> {
    if (type === "file") {
      await invoke("file_create", { path: path, initContent: "\n" });
    } else {
      await invoke("folder_create", { path: path });
    }
  }

  public async deleteFileSystemNode(path: string): Promise<void> {
    await invoke("file_delete", { path: path });
  }

  public async openFile(path: string): Promise<void> {
    await invoke<string>("file_open", { path: path });
  }

  public async closeFile(path: string): Promise<void> {
    await invoke("file_close", { path: path });
  }

  public async syncFile(path: string): Promise<string> {
    const response: any = await invoke("file_sync", { path: path });
    return response.content;
  }

  public async updateFileContent(update: FileUpdatePayload): Promise<void> {
    if (update.type === "add") {
      await invoke("file_add", {
        path: update.path,
        offset: update.offset,
        content: update.content,
      });
    } else {
      await invoke("file_remove", {
        path: update.path,
        start: update.start,
        end: update.end,
      });
    }
  }

  public async onFileUpdate(
    callback: (update: FileUpdatePayload) => void
  ): Promise<() => void> {
    const unlisten = await listen("update_file", (event) => {
      const update = JSON.parse(event.payload as string) as FileUpdatePayload;
      callback(update);
    });
    return unlisten;
  }
  public async executeCommand(command: string): Promise<any> {
    return invoke("execute_command", { command });
  }

  public async hoverWord(
    path: string,
    line: number,
    character: number
  ): Promise<unknown> {
    const response: unknown = await invoke("lsp_definition", { path, line, character });
    const parsedResponse = JSON.parse(response.content);
    const result = parsedResponse.result[0];

    const pathDefined = result.uri.substring(7); // Example path: "file:///path/to/your/javascript/definition.js", we skip "file://"
    const lineDefined = result.range.start.line;
    const start = result.range.start.character;
    const end = result.range.end.character;

    return { pathDefined, lineDefined, start, end };
  }
}

//TODO: Update types for responses
