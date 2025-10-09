

import { ApiClient } from './ApiClient';

/**
 * Implements the ApiClient interface for the Tauri native desktop environment.
 *
 * All methods in this class communicate with the Rust core via Tauri's `invoke`
 * function, which is a secure and high-performance Inter-Process Communication (IPC)
 * bridge. The Rust backend is responsible for all direct network communication.
 */
export class TauriClient implements ApiClient {
  public async login(_email: string, _password: string): Promise<any> {
    // return invoke('login_command', { email, password });
  }

  public async register(_email: string, _password: string): Promise<any> {
    // return invoke('register_command', { email, password });
  }
  public async saveConfig(content: string, fileName: string): Promise<any> {
     return invoke('saveConfig', {content, fileName });
  }
  public async readConfig(fileName: string): Promise<string> {
    
  }
}

//TODO: Update types for responses
