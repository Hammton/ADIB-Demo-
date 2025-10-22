/**
 * Unit Tests for ABACUS Authentication Service
 * 
 * Phase 1 - Task 1.3
 * Status: ✅ IMPLEMENTED
 */

import { getAbacusToken, clearAbacusTokenCache } from '@/services/abacus/auth';

// Mock fetch globally
global.fetch = jest.fn();

describe('AbacusTokenManager', () => {
  const mockTokenResponse = {
    access_token: 'mock_token_12345',
    token_type: 'bearer',
    expires_in: 3600,
  };

  beforeEach(() => {
    // Clear cache before each test
    clearAbacusTokenCache();
    
    // Reset fetch mock
    (global.fetch as jest.Mock).mockReset();
    
    // Set environment variables
    process.env.ABACUS_TOKEN_URL = 'https://test.com/api/Token';
    process.env.ABACUS_USERNAME = 'test_user';
    process.env.ABACUS_PASSWORD = 'test_password';
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('fetches token on first call', async () => {
    // Mock successful token response
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockTokenResponse,
    });

    const token = await getAbacusToken();

    expect(token).toBe('mock_token_12345');
    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(global.fetch).toHaveBeenCalledWith(
      'https://test.com/api/Token',
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      })
    );
  });

  test('returns cached token on second call', async () => {
    // Mock successful token response
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockTokenResponse,
    });

    // First call - should fetch
    const token1 = await getAbacusToken();
    
    // Second call - should use cache
    const token2 = await getAbacusToken();

    expect(token1).toBe(token2);
    expect(global.fetch).toHaveBeenCalledTimes(1); // Only called once
  });

  test('refreshes expired token', async () => {
    // Mock first token with very short expiry
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        ...mockTokenResponse,
        expires_in: 1, // 1 second expiry
      }),
    });

    // First call
    const token1 = await getAbacusToken();

    // Wait for token to expire (plus buffer)
    await new Promise((resolve) => setTimeout(resolve, 1100));

    // Mock second token
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        ...mockTokenResponse,
        access_token: 'new_token_67890',
      }),
    });

    // Second call - should fetch new token
    const token2 = await getAbacusToken();

    expect(token1).toBe('mock_token_12345');
    expect(token2).toBe('new_token_67890');
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  test('throws error on invalid credentials (401)', async () => {
    // Mock 401 response
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 401,
      text: async () => 'Invalid credentials',
    });

    await expect(getAbacusToken()).rejects.toThrow(
      'ABACUS authentication failed (401)'
    );
  });

  test('throws error on network failure', async () => {
    // Mock network error
    (global.fetch as jest.Mock).mockRejectedValueOnce(
      new Error('Network error')
    );

    await expect(getAbacusToken()).rejects.toThrow(
      'Failed to fetch ABACUS token'
    );
  });

  test('throws error when environment variables are missing', async () => {
    // Clear environment variables
    delete process.env.ABACUS_TOKEN_URL;

    await expect(getAbacusToken()).rejects.toThrow(
      'Missing ABACUS credentials'
    );
  });

  test('throws error when access_token is missing in response', async () => {
    // Mock response without access_token
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        token_type: 'bearer',
        expires_in: 3600,
        // Missing access_token
      }),
    });

    await expect(getAbacusToken()).rejects.toThrow(
      'ABACUS token response missing access_token field'
    );
  });

  test('uses default expiry when expires_in is not provided', async () => {
    // Mock response without expires_in
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        access_token: 'mock_token',
        token_type: 'bearer',
        // Missing expires_in - should default to 3600
      }),
    });

    const token = await getAbacusToken();

    expect(token).toBe('mock_token');
    // Token should be cached (not expired immediately)
    
    const token2 = await getAbacusToken();
    expect(token2).toBe('mock_token');
    expect(global.fetch).toHaveBeenCalledTimes(1); // Still cached
  });

  test('clearCache forces new token fetch', async () => {
    // Mock first token
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockTokenResponse,
    });

    const token1 = await getAbacusToken();

    // Clear cache
    clearAbacusTokenCache();

    // Mock second token
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        ...mockTokenResponse,
        access_token: 'new_token_after_clear',
      }),
    });

    const token2 = await getAbacusToken();

    expect(token1).toBe('mock_token_12345');
    expect(token2).toBe('new_token_after_clear');
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });
});
