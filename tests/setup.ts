/**
 * Jest Test Setup
 * Runs before all tests
 */

// Load environment variables for tests
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

// Set test timeout
jest.setTimeout(30000);

// Add any global test setup here
// For example, you can set up global mocks or test utilities

// Suppress console logs during tests (optional)
// global.console = {
//   ...console,
//   log: jest.fn(),
//   debug: jest.fn(),
//   info: jest.fn(),
//   warn: jest.fn(),
// };
