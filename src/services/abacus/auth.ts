/**
 * ABACUS Authentication Service
 * Handles OAuth2 token management with caching
 * 
 * Phase 1 - Task 1.3
 * Status: ✅ IMPLEMENTED
 */

import type { AbacusTokenResponse } from '@/types/abacus';

/**
 * Singleton class for managing ABACUS OAuth2 tokens
 * Implements token caching with automatic refresh
 */
class AbacusTokenManager {
  private static instance: AbacusTokenManager;
  private token: string | null = null;
  private expiry: number = 0;

  private constructor() {
    // Private constructor for singleton pattern
  }

  /**
   * Get singleton instance
   */
  static getInstance(): AbacusTokenManager {
    if (!AbacusTokenManager.instance) {
      AbacusTokenManager.instance = new AbacusTokenManager();
    }
    return AbacusTokenManager.instance;
  }

  /**
   * Get valid access token (cached or fresh)
   * @returns Valid ABACUS access token
   * @throws Error if authentication fails
   */
  async getToken(): Promise<string> {
    // Return cached token if still valid
    if (this.token && !this.isTokenExpired()) {
      console.log('[ABACUS Auth] Using cached token');
      return this.token;
    }

    // Fetch new token
    console.log('[ABACUS Auth] Fetching new token...');
    const tokenResponse = await this.fetchNewToken();
    this.cacheToken(tokenResponse);

    return this.token!;
  }

  /**
   * Fetch new token from ABACUS API
   * @private
   */
  private async fetchNewToken(): Promise<AbacusTokenResponse> {
    const tokenUrl = process.env.ABACUS_TOKEN_URL;
    const username = process.env.ABACUS_USERNAME;
    const password = process.env.ABACUS_PASSWORD;

    // Validate environment variables
    if (!tokenUrl || !username || !password) {
      throw new Error(
        'Missing ABACUS credentials. Please set ABACUS_TOKEN_URL, ABACUS_USERNAME, and ABACUS_PASSWORD in environment variables.'
      );
    }

    try {
      const response = await fetch(tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'password',
          username,
          password,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `ABACUS authentication failed (${response.status}): ${errorText}`
        );
      }

      const data = (await response.json()) as AbacusTokenResponse;

      if (!data.access_token) {
        throw new Error('ABACUS token response missing access_token field');
      }

      console.log('[ABACUS Auth] ✅ Token obtained successfully');
      return data;
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to fetch ABACUS token: ${error.message}`);
      }
      throw new Error('Failed to fetch ABACUS token: Unknown error');
    }
  }

  /**
   * Cache token with expiry time
   * @private
   */
  private cacheToken(tokenResponse: AbacusTokenResponse): void {
    this.token = tokenResponse.access_token;

    // Set expiry time (subtract 60 seconds as buffer to refresh before actual expiry)
    const expiresIn = tokenResponse.expires_in || 3600; // Default to 1 hour if not provided
    const bufferSeconds = 60;
    this.expiry = Date.now() + (expiresIn - bufferSeconds) * 1000;

    console.log(
      `[ABACUS Auth] Token cached, expires in ${expiresIn} seconds`
    );
  }

  /**
   * Check if cached token is expired
   * @private
   */
  private isTokenExpired(): boolean {
    return Date.now() >= this.expiry;
  }

  /**
   * Clear cached token (useful for testing or forced refresh)
   */
  clearCache(): void {
    this.token = null;
    this.expiry = 0;
    console.log('[ABACUS Auth] Token cache cleared');
  }
}

/**
 * Get valid ABACUS access token
 * This is the main function to use throughout the application
 * 
 * @returns Promise<string> Valid access token
 * @throws Error if authentication fails
 * 
 * @example
 * const token = await getAbacusToken();
 * // Use token in Authorization header
 */
export async function getAbacusToken(): Promise<string> {
  return AbacusTokenManager.getInstance().getToken();
}

/**
 * Clear cached token (useful for testing)
 * @internal
 */
export function clearAbacusTokenCache(): void {
  AbacusTokenManager.getInstance().clearCache();
}
