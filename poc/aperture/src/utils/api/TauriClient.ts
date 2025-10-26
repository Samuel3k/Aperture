import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";

import { FileSystemNode, FileUpdatePayload } from "../../types/FileSystem";
import { Project } from "../../types/Project";
import { Session, SessionConfig } from "../../types/Session";
import { ApiClient } from "./ApiClient";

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
    return invoke("exit");
  }

  public async register(email: string, password: string): Promise<any> {
    return invoke("register", { email, password });
  }

  public async commitConfig(): Promise<any> {
    return invoke("commit_config");
  }

  public async readConfig(fileName: string): Promise<string> {
    return invoke("open_config", { configPath: fileName });
  }

  public async updateConfigString(content: string): Promise<any> {
    return invoke("update_config_string", { newString: content });
  }

  public async validateConfig(): Promise<any> {
    return invoke("validate_config");
  }

  public endConfigSession(): void {
    invoke("end_config_session");
  }

  public async createDefaultConfig(filePath: string): Promise<void> {
    return invoke("create_default_config", { configPath: filePath });
  }
  public async fetchSessions(_project: bigint): Promise<Session[]> {
    throw new Error("Not implemented");
  }
  public async createSession(_session: SessionConfig): Promise<void> {
    throw new Error("Not implemented");
  }

  public async hoverWord(hoveredWord: string): Promise<string> {
    return invoke("handle_hover", { hoveredWord });
  }

  public async onProjectsUpdate(
    callback: (projects: Project[]) => void
  ): Promise<() => void> {
    const unlisten = await listen("update_projects", (event) => {
      const projects = event.payload as Project[];
      callback(projects);
    });
    return unlisten;
  }

  public async createProject(projectName: string): Promise<any> {
    return invoke("create_project", { projectName });
  }

  public async deleteProject(projectId: bigint): Promise<any> {
    return invoke("delete_project", { projectId });
  }

  public async executeCode(filePath: string): Promise<void> {
    await invoke("execute_code", { filePath });
  }

  public async onFileSystemUpdate(
    callback: (files: FileSystemNode[]) => void
  ): Promise<() => void> {
    const unlisten = await listen("update_filesystem", (event) => {
      const files = event.payload as FileSystemNode[];
      callback(files);
    });
    return unlisten;
  }

  public async createFileSystemNode(
    path: string,
    type: "file" | "directory"
  ): Promise<void> {
    await invoke("create_fs_node", { path, nodeType: type });
  }

  public async deleteFileSystemNode(path: string): Promise<void> {
    await invoke("delete_fs_node", { path });
  }

  public async openFile(path: string): Promise<string> {
    const content = await invoke<string>("file_open", { path });
    return content;
  }

  public async closeFile(path: string): Promise<void> {
    await invoke("file_close", { path });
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
        startOffset: update.startOffset,
        endOffset: update.endOffset,
      });
    }
  }

  public async onFileUpdate(
    callback: (update: FileUpdatePayload) => void
  ): Promise<() => void> {
    const unlisten = await listen("update_file", (event) => {
      const update = event.payload as FileUpdatePayload;
      callback(update);
    });
    return unlisten;
  }
}

//TODO: Update types for responses
