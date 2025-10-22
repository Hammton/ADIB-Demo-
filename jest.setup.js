// Load environment variables for tests
require('dotenv').config({ path: '.env.local' });

// Set test timeout
jest.setTimeout(30000);
