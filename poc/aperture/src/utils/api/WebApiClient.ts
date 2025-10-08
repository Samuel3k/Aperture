import { ApiClient } from './ApiClient';

/**
 * Implements the ApiClient interface for the standard web browser environment.
 *
 * All methods in this class are responsible for making direct network requests
 * (e.g., using `fetch`) to the remote server's API endpoints. This client
 * will be used when the application is deployed as a website.
 */
export class WebApiClient implements ApiClient {
  // @ts-ignore
  private baseUrl: string;

  constructor(baseUrl: string = 'https://api.aperture.dev') {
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

  public async register(_email: string, _password: string): Promise<any> {
    // This would use the `fetch` API to make a POST request to the
    // server's registration endpoint.
  }
}

// TODO: Update types for responses.
// TODO: Maybe use axios interceptors to always have API base URL and auth headers?
