import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";

import { Project } from "../../types/Project";
import { ApiClient } from './ApiClient';

/**
 * Implements the ApiClient interface for the Tauri native desktop environment.
 *
 * All methods in this class communicate with the Rust core via Tauri's `invoke`
 * function, which is a secure and high-performance Inter-Process Communication (IPC)
 * bridge. The Rust backend is responsible for all direct network communication.
 */
export class TauriClient implements ApiClient {
  public async login(email: string, password: string): Promise<any> {
    return invoke("login", { email, password });
  }

  public async logout(): Promise<any> {
    return invoke("logout");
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
  public async fetchSessions(): Promise<void> {
    throw new Error("Not implemented");
  }
  public async createSession(name: string, sessionConfig: string): Promise<void> {
    return invoke("create_session", { name, template: sessionConfig });
  }
  public async connectToSession(id: bigint): Promise<void> {
    return invoke("connect_to_session", { id })
  }
  public async deleteSession(_id: bigint): Promise<void> {
    throw new Error("Not implemented")
  }


  public async hoverWord(hoveredWord: string): Promise<string> {
    return invoke("handle_hover", { hoveredWord });
  }

  public async onProjectsUpdate(
    callback: (projects: Project[]) => void
  ): Promise<() => void> {
    const unlisten = await listen("update_projects", (event) => {
      const projects = event.payload as any[];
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
}

//TODO: Update types for responses
