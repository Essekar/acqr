/**
 * Setup file for Jest tests
 * Configures test environment and global settings
 */

// Add custom matchers or global test configuration here
// This file runs before each test file

// Configure fast-check for property-based tests
import * as fc from 'fast-check';

// Set default number of runs for property tests to 100 (minimum requirement)
fc.configureGlobal({
  numRuns: 100,
  verbose: true
});

// Mock console methods to reduce noise in tests (optional)
global.console = {
  ...console,
  // Uncomment to suppress console output in tests
  // log: jest.fn(),
  // debug: jest.fn(),
  // info: jest.fn(),
  // warn: jest.fn(),
  // error: jest.fn(),
};
