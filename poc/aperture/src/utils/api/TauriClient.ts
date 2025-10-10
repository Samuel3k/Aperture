import { invoke } from '@tauri-apps/api/core';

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
    // return invoke('login_command', { email, password });
  }

  public async register(email: string, password: string): Promise<any> {
    // return invoke('register_command', { email, password });
  }
  public async commitConfig(): Promise<any> {
    return invoke('commit_config').catch((e: any) => {throw e});
  }
  public async readConfig(fileName: string): Promise<string> {
    return invoke('open_config', { fileName }).catch((e: any) => {throw e}) as Promise<string>;
  }
  public async updateConfigString(content: string): Promise<any> {
    return invoke('update_config_string', { content });
  }
  public async validateConfig(): Promise<any> {
    return invoke('validate_config')
  }
  public endConfigSession(): void {
    invoke('end_config_session');
  }

}

//TODO: Update types for responses
