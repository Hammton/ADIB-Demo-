/**
 * Unit Tests for ABACUS API Client
 * 
 * Phase 1 - Task 1.4
 * Status: ✅ IMPLEMENTED
 */

import { AbacusClient, AbacusApiError } from '@/services/abacus/client';
import * as auth from '@/services/abacus/auth';

// Mock the auth module
jest.mock('@/services/abacus/auth');

// Mock fetch globally
global.fetch = jest.fn();

describe('AbacusClient', () => {
  let client: AbacusClient;
  const mockToken = 'mock_token_12345';
  const baseUrl = 'https://test.abacus.com/api';

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockReset();
    
    // Mock getAbacusToken to return a token
    (auth.getAbacusToken as jest.Mock).mockResolvedValue(mockToken);
    
    // Set environment variable for tests
    process.env.ABACUS_API_BASE_URL = baseUrl;
    
    // Create client instance
    client = new AbacusClient(baseUrl);
  });

  describe('constructor', () => {
    test('throws error when baseUrl is empty', () => {
      expect(() => new AbacusClient('')).toThrow(
        'ABACUS_API_BASE_URL is required'
      );
    });

    test('creates instance with valid baseUrl', () => {
      expect(() => new AbacusClient(baseUrl)).not.toThrow();
    });
  });

  describe('get method', () => {
    test('makes GET request with auth header', async () => {
      const mockResponse = { value: [{ EEID: 1, Name: 'Test' }] };
      
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await client.get('/Components');

      expect(result).toEqual(mockResponse);
      expect(global.fetch).toHaveBeenCalledWith(
        'https://test.abacus.com/api/Components',
        expect.objectContaining({
          method: 'GET',
          headers: expect.objectContaining({
            'Authorization': `Bearer ${mockToken}`,
            'Accept': 'application/json',
          }),
        })
      );
    });

    test('handles endpoint with leading slash', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      });

      await client.get('/Components');

      expect(global.fetch).toHaveBeenCalledWith(
        'https://test.abacus.com/api/Components',
        expect.any(Object)
      );
    });

    test('handles endpoint without leading slash', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      });

      await client.get('Components');

      expect(global.fetch).toHaveBeenCalledWith(
        'https://test.abacus.com/api/Components',
        expect.any(Object)
      );
    });
  });

  describe('post method', () => {
    test('makes POST request with body', async () => {
      const requestBody = { Name: 'New Component' };
      const mockResponse = { EEID: 123, Name: 'New Component' };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await client.post('/Components', requestBody);

      expect(result).toEqual(mockResponse);
      expect(global.fetch).toHaveBeenCalledWith(
        'https://test.abacus.com/api/Components',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(requestBody),
        })
      );
    });
  });

  describe('patch method', () => {
    test('makes PATCH request with body', async () => {
      const requestBody = { Name: 'Updated Component' };
      const mockResponse = { EEID: 123, Name: 'Updated Component' };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await client.patch('/Components(123)', requestBody);

      expect(result).toEqual(mockResponse);
      expect(global.fetch).toHaveBeenCalledWith(
        'https://test.abacus.com/api/Components(123)',
        expect.objectContaining({
          method: 'PATCH',
          body: JSON.stringify(requestBody),
        })
      );
    });
  });

  describe('delete method', () => {
    test('makes DELETE request', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      });

      await client.delete('/Components(123)');

      expect(global.fetch).toHaveBeenCalledWith(
        'https://test.abacus.com/api/Components(123)',
        expect.objectContaining({
          method: 'DELETE',
        })
      );
    });
  });

  describe('401 retry logic', () => {
    test('retries on 401 error with fresh token', async () => {
      const mockResponse = { value: [] };

      // First call returns 401
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 401,
        text: async () => 'Unauthorized',
      });

      // Second call (after token refresh) succeeds
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await client.get('/Components');

      expect(result).toEqual(mockResponse);
      expect(global.fetch).toHaveBeenCalledTimes(2);
      expect(auth.clearAbacusTokenCache).toHaveBeenCalledTimes(1);
    });

    test('does not retry infinitely on repeated 401', async () => {
      // Both calls return 401
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 401,
        text: async () => 'Unauthorized',
      });

      await expect(client.get('/Components')).rejects.toThrow(AbacusApiError);
      
      // Should only try twice (original + 1 retry)
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });
  });

  describe('error handling', () => {
    test('throws AbacusApiError on 404', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 404,
        text: async () => 'Component not found',
      });

      try {
        await client.get('/Components(999)');
        fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeInstanceOf(AbacusApiError);
        expect((error as AbacusApiError).statusCode).toBe(404);
        expect((error as AbacusApiError).endpoint).toBe('/Components(999)');
        expect((error as AbacusApiError).responseBody).toBe('Component not found');
      }
    });

    test('throws AbacusApiError on 400', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 400,
        text: async () => 'Bad request',
      });

      await expect(client.get('/Components')).rejects.toThrow(AbacusApiError);
    });

    test('throws AbacusApiError on 500', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 500,
        text: async () => 'Internal server error',
      });

      await expect(client.get('/Components')).rejects.toThrow(AbacusApiError);
    });

    test('throws error on network failure', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(
        new Error('Network error')
      );

      await expect(client.get('/Components')).rejects.toThrow(
        'ABACUS API request failed'
      );
    });
  });

  describe('custom headers', () => {
    test('merges custom headers with default headers', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      });

      await client.get('/Components', {
        headers: { 'X-Custom-Header': 'custom-value' },
      });

      expect(global.fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': `Bearer ${mockToken}`,
            'X-Custom-Header': 'custom-value',
          }),
        })
      );
    });
  });

  describe('URL building', () => {
    test('handles baseUrl with trailing slash', async () => {
      const clientWithSlash = new AbacusClient('https://test.com/api/');
      
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      });

      await clientWithSlash.get('/Components');

      expect(global.fetch).toHaveBeenCalledWith(
        'https://test.com/api/Components',
        expect.any(Object)
      );
    });

    test('handles query parameters in endpoint', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      });

      await client.get('/Components?$top=10&$filter=Name eq \'Test\'');

      expect(global.fetch).toHaveBeenCalledWith(
        'https://test.abacus.com/api/Components?$top=10&$filter=Name eq \'Test\'',
        expect.any(Object)
      );
    });
  });
});
