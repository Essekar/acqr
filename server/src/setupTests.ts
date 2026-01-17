/**
 * Setup file for Jest tests (Backend)
 * Configures test environment and global settings
 */

// Configure fast-check for property-based tests
import * as fc from 'fast-check';

// Set default number of runs for property tests to 100 (minimum requirement)
fc.configureGlobal({
  numRuns: 100,
  verbose: true
});
