/**
 * ABACUS API Client
 * Base client for making authenticated requests to ABACUS REST API
 * 
 * Phase 1 - Task 1.4
 * Status: ✅ IMPLEMENTED
 */

import { getAbacusToken, clearAbacusTokenCache } from './auth';

/**
 * Custom error class for ABACUS API errors
 */
export class AbacusApiError extends Error {
  constructor(
    public statusCode: number,
    public endpoint: string,
    public responseBody: string
  ) {
    super(`ABACUS API Error ${statusCode} at ${endpoint}: ${responseBody}`);
    this.name = 'AbacusApiError';
  }
}

/**
 * Request options for API calls
 */
interface RequestOptions {
  headers?: Record<string, string>;
  body?: unknown;
  retryOn401?: boolean;
}

/**
 * ABACUS API Client
 * Handles authenticated HTTP requests with automatic token refresh
 */
export class AbacusClient {
  constructor(private baseUrl: string) {
    if (!baseUrl) {
      throw new Error(
        'ABACUS_API_BASE_URL is required. Please set it in environment variables.'
      );
    }
  }

  /**
   * Make GET request to ABACUS API
   * @param endpoint - API endpoint (e.g., '/Components')
   * @param options - Request options
   * @returns Parsed JSON response
   */
  async get<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.request<T>('GET', endpoint, options);
  }

  /**
   * Make POST request to ABACUS API
   * @param endpoint - API endpoint
   * @param body - Request body
   * @param options - Request options
   * @returns Parsed JSON response
   */
  async post<T>(
    endpoint: string,
    body: unknown,
    options?: RequestOptions
  ): Promise<T> {
    return this.request<T>('POST', endpoint, { ...options, body });
  }

  /**
   * Make PATCH request to ABACUS API
   * @param endpoint - API endpoint
   * @param body - Request body
   * @param options - Request options
   * @returns Parsed JSON response
   */
  async patch<T>(
    endpoint: string,
    body: unknown,
    options?: RequestOptions
  ): Promise<T> {
    return this.request<T>('PATCH', endpoint, { ...options, body });
  }

  /**
   * Make DELETE request to ABACUS API
   * @param endpoint - API endpoint
   * @param options - Request options
   * @returns Parsed JSON response
   */
  async delete<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.request<T>('DELETE', endpoint, options);
  }

  /**
   * Core request method with authentication and retry logic
   * @private
   */
  private async request<T>(
    method: string,
    endpoint: string,
    options?: RequestOptions
  ): Promise<T> {
    const url = this.buildUrl(endpoint);
    const retryOn401 = options?.retryOn401 !== false; // Default to true

    try {
      const headers = await this.buildHeaders(options?.headers);
      const body = options?.body ? JSON.stringify(options.body) : undefined;

      console.log(`[ABACUS Client] ${method} ${endpoint}`);

      const response = await fetch(url, {
        method,
        headers,
        body,
      });

      // Handle 401 - Token expired, retry once with fresh token
      if (response.status === 401 && retryOn401) {
        console.log('[ABACUS Client] 401 detected, refreshing token...');
        clearAbacusTokenCache();
        
        // Retry with fresh token
        return this.request<T>(method, endpoint, {
          ...options,
          retryOn401: false, // Prevent infinite retry loop
        });
      }

      // Handle other errors
      if (!response.ok) {
        const errorBody = await response.text();
        throw new AbacusApiError(response.status, endpoint, errorBody);
      }

      // Parse and return response
      const data = await response.json();
      console.log(`[ABACUS Client] ✅ ${method} ${endpoint} successful`);
      
      return data as T;
    } catch (error) {
      if (error instanceof AbacusApiError) {
        throw error;
      }

      if (error instanceof Error) {
        throw new Error(
          `ABACUS API request failed for ${endpoint}: ${error.message}`
        );
      }

      throw new Error(`ABACUS API request failed for ${endpoint}: Unknown error`);
    }
  }

  /**
   * Build full URL from endpoint
   * @private
   */
  private buildUrl(endpoint: string): string {
    // Remove leading slash if present
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
    
    // Remove trailing slash from baseUrl if present
    const cleanBaseUrl = this.baseUrl.endsWith('/')
      ? this.baseUrl.slice(0, -1)
      : this.baseUrl;

    return `${cleanBaseUrl}/${cleanEndpoint}`;
  }

  /**
   * Build request headers with authentication
   * @private
   */
  private async buildHeaders(
    customHeaders?: Record<string, string>
  ): Promise<Record<string, string>> {
    const token = await getAbacusToken();

    return {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      ...customHeaders,
    };
  }
}

/**
 * Singleton instance of ABACUS API client (lazy-loaded)
 */
let clientInstance: AbacusClient | null = null;

/**
 * Get singleton instance of ABACUS API client
 * Use this throughout the application
 * 
 * @example
 * const data = await abacusClient.get('/Components?$top=10');
 */
export const abacusClient = {
  get: async <T>(endpoint: string, options?: RequestOptions) => {
    if (!clientInstance) {
      clientInstance = new AbacusClient(process.env.ABACUS_API_BASE_URL || '');
    }
    return clientInstance.get<T>(endpoint, options);
  },
  post: async <T>(endpoint: string, body: unknown, options?: RequestOptions) => {
    if (!clientInstance) {
      clientInstance = new AbacusClient(process.env.ABACUS_API_BASE_URL || '');
    }
    return clientInstance.post<T>(endpoint, body, options);
  },
  patch: async <T>(endpoint: string, body: unknown, options?: RequestOptions) => {
    if (!clientInstance) {
      clientInstance = new AbacusClient(process.env.ABACUS_API_BASE_URL || '');
    }
    return clientInstance.patch<T>(endpoint, body, options);
  },
  delete: async <T>(endpoint: string, options?: RequestOptions) => {
    if (!clientInstance) {
      clientInstance = new AbacusClient(process.env.ABACUS_API_BASE_URL || '');
    }
    return clientInstance.delete<T>(endpoint, options);
  },
};
