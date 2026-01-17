# Implementation Plan: Salesforce Integration Real Data

## Overview

This implementation plan ensures the Salesforce Post-Acquisition Integration system operates end-to-end with real data only, eliminating all mock data. The plan follows an incremental approach: validate and fix backend data processing, ensure frontend binds to real API responses, add comprehensive testing, and verify end-to-end workflows.

## Tasks

- [x] 1. Set up property-based testing infrastructure
  - Install fast-check library for backend and frontend
  - Create test utilities for generating random datasets
  - Set up test configuration with minimum 100 iterations
  - _Requirements: All (testing foundation)_

- [ ] 2. Verify and fix file upload validation
  - [x] 2.1 Implement comprehensive upload validation
    - Validate JSON syntax before parsing
    - Validate schema contains required arrays (users, accounts, contacts, opportunities)
    - Handle both array-wrapped and direct JSON formats
    - Return descriptive error messages for validation failures
    - Clean up temporary files on error
    - _Requirements: 1.1, 1.2, 1.5, 1.6, 10.1, 10.2_
  
  - [ ] 2.2 Write property test for upload validation round trip
    - **Property 1: Upload Validation Round Trip**
    - **Validates: Requirements 1.3, 1.4, 2.2**
  
  - [ ] 2.3 Write property test for invalid upload rejection
    - **Property 2: Invalid Upload Rejection**
    - **Validates: Requirements 1.1, 1.2, 1.5, 1.6, 10.1, 10.2**
  
  - [ ] 2.4 Write unit tests for upload edge cases
    - Test empty JSON object
    - Test missing required fields
    - Test malformed JSON syntax
    - Test file system errors
    - _Requirements: 1.1, 1.2, 1.5, 1.6_

- [ ] 3. Verify and fix status endpoint
  - [x] 3.1 Implement accurate status reporting
    - Check file existence for both companies
    - Load and count records when files exist
    - Return null counts when files don't exist
    - Handle file loading errors gracefully
    - _Requirements: 2.1, 2.2, 2.3_
  
  - [ ] 3.2 Write unit tests for status endpoint
    - Test with both files present
    - Test with one file missing
    - Test with both files missing
    - Test with corrupted files
    - _Requirements: 2.1, 2.2, 2.3_

- [ ] 4. Verify and fix duplicate detection algorithms
  - [ ] 4.1 Implement domain extraction logic
    - Extract from domain field if present
    - Extract from website field with normalization
    - Remove protocol, www prefix, trailing slashes
    - Return null if neither field exists
    - _Requirements: 3.2_
  
  - [ ] 4.2 Implement Levenshtein distance calculation
    - Calculate edit distance between strings
    - Normalize to similarity score (0.0 to 1.0)
    - Ensure symmetry (similarity(A,B) = similarity(B,A))
    - Handle empty strings correctly
    - _Requirements: 3.3_
  
  - [ ] 4.3 Implement conflict detection
    - Compare owner_id, billing_country, industry, segment
    - Create conflict records with field name and values
    - Return array of all detected conflicts
    - _Requirements: 3.4_
  
  - [ ] 4.4 Implement classification logic
    - AUTO_MERGE: domain match + similarity >= 85% + (no conflicts OR only owner)
    - NEEDS_HUMAN: domain match with multiple conflicts OR high similarity without domain
    - REJECT: low confidence or insufficient signals
    - Return null for very low confidence pairs
    - _Requirements: 3.5, 3.6, 3.7, 3.8, 3.9_
  
  - [ ] 4.5 Implement winner selection logic
    - Prefer higher revenue if difference > 10%
    - Fallback to more opportunities
    - Fallback to more recent created_date
    - Include explanation for selection
    - _Requirements: 4.1, 4.2, 4.3, 4.4_
  
  - [ ] 4.6 Write property test for domain extraction consistency
    - **Property 3: Domain Extraction Consistency**
    - **Validates: Requirements 3.2**
  
  - [ ] 4.7 Write property test for name similarity symmetry
    - **Property 4: Name Similarity Symmetry**
    - **Validates: Requirements 3.3**
  
  - [ ] 4.8 Write property test for conflict detection completeness
    - **Property 5: Conflict Detection Completeness**
    - **Validates: Requirements 3.4**
  
  - [ ] 4.9 Write property test for classification correctness
    - **Property 6: Classification Correctness**
    - **Validates: Requirements 3.5, 3.6, 3.7, 3.8, 3.9**
  
  - [ ] 4.10 Write property test for winner selection hierarchy
    - **Property 7: Winner Selection Hierarchy**
    - **Validates: Requirements 4.1, 4.2, 4.3, 4.4**
  
  - [ ] 4.11 Write property test for duplicate pair completeness
    - **Property 8: Duplicate Pair Completeness**
    - **Validates: Requirements 3.10, 4.4, 4.5**

- [ ] 5. Checkpoint - Ensure duplicate detection tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 6. Verify and fix merge operation logic
  - [x] 6.1 Implement atomic merge operation
    - Create or update winner account in mainco.json
    - Mark loser account with merged_into = winner_id
    - Add loser_id to winner.merged_from array (with deduplication)
    - Reattach all loser contacts to winner in mainco
    - Reattach all loser opportunities to winner in mainco
    - Copy all users from both companies to mainco (deduplicated)
    - Persist merge decision to decisions.json
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_
  
  - [ ] 6.2 Write property test for merge operation atomicity
    - **Property 9: Merge Operation Atomicity**
    - **Validates: Requirements 5.1, 5.2, 5.3, 5.4, 5.5, 5.6**
  
  - [ ] 6.3 Write property test for user deduplication in MainCo
    - **Property 10: User Deduplication in MainCo**
    - **Validates: Requirements 5.7**
  
  - [ ] 6.4 Write property test for merged_from array uniqueness
    - **Property 13: Merged From Array Uniqueness**
    - **Validates: Requirements 6.5**
  
  - [ ] 6.5 Write unit tests for merge edge cases
    - Test merging with no contacts or opportunities
    - Test merging with duplicate user IDs
    - Test merging same pair twice
    - Test merge with non-existent account IDs
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 10.4_

- [ ] 7. Verify and fix decision persistence
  - [ ] 7.1 Implement decision recording
    - Record merge decisions with pair_id, winner_id, loser_id, timestamp
    - Record reject decisions with pair_id, timestamp
    - Append to decisions.json without overwriting
    - _Requirements: 6.1, 6.2_
  
  - [ ] 7.2 Implement idempotency checks
    - Filter out rejected pairs from simulation results
    - Filter out merged accounts (with merged_into) from simulation
    - Ensure merged_from array doesn't contain duplicates
    - _Requirements: 6.3, 6.4, 6.5_
  
  - [ ] 7.3 Write property test for decision persistence structure
    - **Property 11: Decision Persistence Structure**
    - **Validates: Requirements 6.1, 6.2**
  
  - [ ] 7.4 Write property test for idempotency of duplicate detection
    - **Property 12: Idempotency of Duplicate Detection**
    - **Validates: Requirements 6.3, 6.4**
  
  - [ ] 7.5 Write unit tests for decision persistence
    - Test merge decision recording
    - Test reject decision recording
    - Test idempotency after reject
    - Test idempotency after merge
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [ ] 8. Checkpoint - Ensure merge and persistence tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 9. Verify and fix chat query grounding
  - [ ] 9.1 Implement intent parsing
    - Parse "duplicates for <domain/account>" queries
    - Parse "who owns <account>" queries
    - Parse "what got merged into <account>" queries
    - Return unknown intent for unrecognized patterns
    - _Requirements: 7.1, 7.2, 7.3, 7.5_
  
  - [ ] 9.2 Implement flexible account lookup
    - Try exact name match first
    - Fallback to partial name match
    - Fallback to domain match
    - Fallback to ID match
    - Return null if no match found
    - _Requirements: 7.7_
  
  - [ ] 9.3 Implement duplicates query handler
    - Find account by search term
    - Filter simulation results for that account
    - Return duplicate pairs with confidence and reasons
    - Handle case when no simulation exists
    - Handle case when account not found
    - _Requirements: 7.1, 7.2_
  
  - [ ] 9.4 Implement ownership query handler
    - Find account by name
    - Look up owner in users data
    - Get all open opportunities for account
    - Return owner details and opportunity list
    - Handle case when account not found
    - _Requirements: 7.3, 7.4_
  
  - [ ] 9.5 Implement merge history query handler
    - Find account by name
    - Get merged_from array
    - Look up merged accounts by ID
    - Get reasons and confidence from simulation
    - Return merge history with details
    - Handle case when no merges exist
    - _Requirements: 7.5, 7.6_
  
  - [ ] 9.6 Write property test for chat query grounding - duplicates
    - **Property 14: Chat Query Grounding - Duplicates**
    - **Validates: Requirements 7.1, 7.2**
  
  - [ ] 9.7 Write property test for chat query grounding - ownership
    - **Property 15: Chat Query Grounding - Ownership**
    - **Validates: Requirements 7.3, 7.4**
  
  - [ ] 9.8 Write property test for chat query grounding - merge history
    - **Property 16: Chat Query Grounding - Merge History**
    - **Validates: Requirements 7.5, 7.6**
  
  - [ ] 9.9 Write property test for account lookup flexibility
    - **Property 17: Account Lookup Flexibility**
    - **Validates: Requirements 7.7**
  
  - [ ] 9.10 Write unit tests for chat edge cases
    - Test query with no simulation results
    - Test query with account not found
    - Test query with unknown intent
    - Test query with empty message
    - _Requirements: 7.8, 7.9, 10.3_

- [ ] 10. Verify and fix simulation result persistence
  - [ ] 10.1 Implement result saving
    - Create runs directory if not exists
    - Save results to data/runs/<run_id>/results.json
    - Include run_id, timestamp, duplicates, summary
    - _Requirements: 9.1, 9.4_
  
  - [ ] 10.2 Implement latest result retrieval
    - Scan runs directory for all run folders
    - Find most recent by timestamp
    - Return simulation result or null if none exist
    - _Requirements: 9.2, 9.3_
  
  - [ ] 10.3 Write property test for simulation result persistence
    - **Property 19: Simulation Result Persistence**
    - **Validates: Requirements 9.1, 9.2, 9.4**
  
  - [ ] 10.4 Write unit tests for result persistence
    - Test saving results to file
    - Test retrieving latest result
    - Test with no results (empty state)
    - Test with multiple results
    - _Requirements: 9.1, 9.2, 9.3_

- [ ] 11. Checkpoint - Ensure chat and persistence tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 12. Verify and fix frontend data binding
  - [x] 12.1 Remove all mock data from frontend
    - Search for hardcoded arrays or mock states
    - Replace with API calls or empty states
    - Ensure all data comes from backend responses
    - _Requirements: 8.1, 8.2, 8.3, 8.5, 8.6, 8.7_
  
  - [x] 12.2 Implement empty states for all tabs
    - Connect Companies: show "No dataset loaded" when status.exists = false
    - Analyze & Merge: show "Run analysis to see results" when results = null
    - MainCo View: show "Load accounts to see data" when mainCoAccounts = []
    - _Requirements: 2.4_
  
  - [ ] 12.3 Implement status refresh after upload
    - Call fetchStatus() after successful upload
    - Update UI to show new counts immediately
    - _Requirements: 2.5_
  
  - [ ] 12.4 Implement results refresh after merge
    - Call fetchResults() after successful merge
    - Call fetchMainCo() after successful merge
    - Update UI to show updated data
    - _Requirements: 8.6_
  
  - [ ] 12.5 Write integration tests for frontend data binding
    - Test Connect Companies tab loads status
    - Test Analyze & Merge tab displays results
    - Test MainCo View tab displays accounts
    - Test merge button triggers API and refreshes
    - Test chat query displays response
    - _Requirements: 8.1, 8.2, 8.3, 8.5, 8.6, 8.7_
  
  - [ ] 12.6 Write property test for frontend data binding - no mock data
    - **Property 18: Frontend Data Binding - No Mock Data**
    - **Validates: Requirements 8.4**

- [ ] 13. Verify and fix error handling
  - [ ] 13.1 Implement consistent error responses
    - All API errors return JSON with success: false and message
    - Upload errors return 400 for validation, 500 for system errors
    - Merge errors return 400 for missing params, 500 for not found
    - Chat errors return 400 for missing message, 500 for processing errors
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_
  
  - [ ] 13.2 Implement frontend error handling
    - Display network errors when backend unreachable
    - Display API error messages from response
    - Show alerts or toasts for errors
    - Don't crash on errors
    - _Requirements: 10.6_
  
  - [ ] 13.3 Write property test for error response structure
    - **Property 20: Error Response Structure**
    - **Validates: Requirements 10.5**
  
  - [ ] 13.4 Write unit tests for error handling
    - Test invalid JSON upload error
    - Test invalid schema upload error
    - Test merge with missing params error
    - Test merge with non-existent IDs error
    - Test frontend network error display
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.6_

- [ ] 14. End-to-end integration testing
  - [ ] 14.1 Write integration test for upload → analyze → merge workflow
    - Upload CompanyA dataset
    - Upload CompanyB dataset
    - Run analysis
    - Verify duplicate pairs returned
    - Merge a pair
    - Verify MainCo updated
    - Query chat for merge history
    - _Requirements: 1.1-1.6, 2.1-2.5, 3.1-3.10, 5.1-5.7, 7.1-7.7_
  
  - [ ] 14.2 Write integration test for idempotency workflow
    - Run analysis
    - Reject a pair
    - Run analysis again
    - Verify rejected pair doesn't reappear
    - Merge a pair
    - Run analysis again
    - Verify merged accounts don't appear
    - _Requirements: 6.1-6.5_
  
  - [ ] 14.3 Write integration test for error recovery workflow
    - Upload invalid JSON
    - Verify error message
    - Upload valid JSON
    - Verify success
    - Attempt merge with invalid IDs
    - Verify error message
    - _Requirements: 10.1-10.6_

- [ ] 15. Final checkpoint - Ensure all tests pass
  - Run all unit tests
  - Run all property tests
  - Run all integration tests
  - Verify no mock data exists in codebase
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties with minimum 100 iterations
- Unit tests validate specific examples and edge cases
- Integration tests validate end-to-end workflows
- All frontend data must come from API responses (no mock data)
- All backend data must come from JSON files (no hardcoded arrays)
