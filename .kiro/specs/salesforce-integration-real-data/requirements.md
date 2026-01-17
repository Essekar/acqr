# Requirements Document

## Introduction

This specification defines the requirements for ensuring the Salesforce Post-Acquisition Integration system operates end-to-end with real data only, eliminating all mock data and ensuring complete functionality from file upload through duplicate detection, merging, and chat queries. The system merges two Salesforce organizations (CompanyA and CompanyB) into a unified MainCo organization using JSON files as the source of truth.

## Glossary

- **System**: The Salesforce Post-Acquisition Integration application (frontend + backend)
- **Dataset**: A JSON file containing users, accounts, contacts, and opportunities for a company
- **Duplicate_Pair**: Two accounts from different companies that potentially represent the same entity
- **Merge_Operation**: The process of combining a loser account into a winner account
- **MainCo**: The canonical merged organization containing deduplicated accounts
- **Bucket**: A classification category for duplicate pairs (AUTO_MERGE, NEEDS_HUMAN, REJECT)
- **Backend**: The Express + TypeScript API server
- **Frontend**: The React + TypeScript user interface
- **Empty_State**: UI display when no data exists for a given context
- **Child_Record**: A contact or opportunity associated with an account

## Requirements

### Requirement 1: File Upload and Validation

**User Story:** As a user, I want to upload real JSON datasets for CompanyA and CompanyB, so that the system can analyze and merge actual data.

#### Acceptance Criteria

1. WHEN a user uploads a JSON file for CompanyA or CompanyB, THE System SHALL validate the file contains valid JSON
2. WHEN a JSON file is uploaded, THE System SHALL validate the schema contains users, accounts, contacts, and opportunities arrays
3. WHEN a valid dataset is uploaded, THE System SHALL persist it to the data directory as companyA.json or companyB.json
4. WHEN a dataset is successfully uploaded, THE System SHALL return the count of users, accounts, contacts, and opportunities
5. WHEN an invalid JSON file is uploaded, THE System SHALL reject the upload and return a descriptive error message
6. WHEN a dataset with missing required fields is uploaded, THE System SHALL reject the upload and return a schema validation error

### Requirement 2: Dataset Status and Empty States

**User Story:** As a user, I want to see the current status of uploaded datasets, so that I know what data is available for analysis.

#### Acceptance Criteria

1. WHEN the status endpoint is called, THE System SHALL return whether CompanyA and CompanyB datasets exist
2. WHEN a dataset exists, THE System SHALL return accurate counts of users, accounts, contacts, and opportunities
3. WHEN a dataset does not exist, THE System SHALL return null for counts
4. WHEN no datasets are uploaded, THE Frontend SHALL display empty state messages indicating no data is loaded
5. WHEN a dataset is uploaded, THE Frontend SHALL immediately update to show the dataset counts

### Requirement 3: Duplicate Detection Algorithm

**User Story:** As a user, I want the system to automatically detect duplicate accounts using real algorithms, so that I can identify accounts that need merging.

#### Acceptance Criteria

1. WHEN duplicate detection runs, THE System SHALL compare all accounts from CompanyA with all accounts from CompanyB
2. WHEN comparing accounts, THE System SHALL extract domains from the domain or website fields
3. WHEN two accounts have matching domains, THE System SHALL calculate name similarity using Levenshtein distance
4. WHEN two accounts are compared, THE System SHALL detect conflicts in owner_id, billing_country, industry, and segment fields
5. WHEN accounts have exact domain match and name similarity >= 85% and zero conflicts, THE System SHALL classify as AUTO_MERGE
6. WHEN accounts have exact domain match and name similarity >= 85% and only owner conflict, THE System SHALL classify as AUTO_MERGE
7. WHEN accounts have exact domain match but multiple conflicts, THE System SHALL classify as NEEDS_HUMAN
8. WHEN accounts have high name similarity (>= 88%) but different domains, THE System SHALL classify as NEEDS_HUMAN
9. WHEN accounts have low similarity or insufficient matching signals, THE System SHALL classify as REJECT
10. WHEN duplicate detection completes, THE System SHALL return confidence scores, reasons, and detected conflicts for each pair

### Requirement 4: Winner Selection Logic

**User Story:** As a user, I want the system to intelligently select winners for duplicate pairs, so that the most valuable account data is preserved.

#### Acceptance Criteria

1. WHEN determining a winner, THE System SHALL prefer the account with higher annual_revenue if the difference exceeds 10%
2. WHEN annual revenues are similar, THE System SHALL prefer the account with more opportunities
3. WHEN opportunity counts are equal, THE System SHALL prefer the account with a more recent created_date
4. WHEN a winner is selected, THE System SHALL provide an explanation for the selection
5. WHEN a duplicate pair is created, THE System SHALL include both winner_id and loser_id

### Requirement 5: Merge Operation Correctness

**User Story:** As a user, I want merge operations to correctly combine accounts and reattach child records, so that no data is lost during merging.

#### Acceptance Criteria

1. WHEN a merge is executed, THE System SHALL create or update the winner account in mainco.json
2. WHEN a merge is executed, THE System SHALL mark the loser account with merged_into pointing to the winner_id
3. WHEN a merge is executed, THE System SHALL add the loser_id to the winner's merged_from array
4. WHEN a merge is executed, THE System SHALL reattach all loser contacts to the winner account in mainco.json
5. WHEN a merge is executed, THE System SHALL reattach all loser opportunities to the winner account in mainco.json
6. WHEN a merge is executed, THE System SHALL persist the merge decision to decisions.json with timestamp
7. WHEN a merge is executed, THE System SHALL copy all users from both companies to mainco.json if not already present

### Requirement 6: Idempotency and Decision Persistence

**User Story:** As a user, I want merge and reject decisions to be persisted, so that duplicate pairs don't reappear after being processed.

#### Acceptance Criteria

1. WHEN a merge decision is made, THE System SHALL record the decision in decisions.json with pair_id, winner_id, loser_id, and timestamp
2. WHEN a reject decision is made, THE System SHALL record the decision in decisions.json with pair_id and timestamp
3. WHEN duplicate detection runs, THE System SHALL exclude pairs that have been rejected in previous decisions
4. WHEN duplicate detection runs, THE System SHALL exclude accounts that have been merged (marked with merged_into)
5. WHEN the same duplicate pair is processed multiple times, THE System SHALL update the merged_from array without duplication

### Requirement 7: Chat Query Grounding

**User Story:** As a user, I want to query the system about duplicates, ownership, and merge history, so that I can understand the data and merge decisions.

#### Acceptance Criteria

1. WHEN a user queries "duplicates for <domain>", THE System SHALL return all duplicate pairs involving accounts with that domain
2. WHEN a user queries "duplicates for <account name>", THE System SHALL find the account by name and return its duplicate pairs
3. WHEN a user queries "who owns <account>", THE System SHALL return the owner name, role, and region from the users data
4. WHEN a user queries "who owns <account>", THE System SHALL return all open opportunities for that account with stage, amount, and close_date
5. WHEN a user queries "what got merged into <account>", THE System SHALL return all accounts in the merged_from array
6. WHEN a user queries "what got merged into <account>", THE System SHALL return the reasons and confidence scores from the simulation results
7. WHEN a chat query references an account, THE System SHALL search by exact name, partial name, domain, or ID
8. WHEN no simulation results exist, THE System SHALL return a message indicating simulation must be run first
9. WHEN an account is not found, THE System SHALL return a message indicating no matching account exists

### Requirement 8: Frontend Data Binding

**User Story:** As a developer, I want all frontend UI components to render data from API responses only, so that no mock data exists in the application.

#### Acceptance Criteria

1. WHEN the Connect Companies tab loads, THE Frontend SHALL call the status endpoint and display real counts or empty states
2. WHEN the Analyze & Merge tab loads, THE Frontend SHALL display results from the latest simulation or an empty state
3. WHEN the Run Analysis button is clicked, THE Frontend SHALL call the analyze endpoint and display real duplicate pairs
4. WHEN duplicate pairs are displayed, THE Frontend SHALL render data from the API response including confidence, reasons, and conflicts
5. WHEN the MainCo View tab loads, THE Frontend SHALL call the mainco/accounts endpoint and display real accounts or an empty state
6. WHEN a merge button is clicked, THE Frontend SHALL call the merge endpoint and refresh the results from the API
7. WHEN a chat query is submitted, THE Frontend SHALL call the chat endpoint and display the real response

### Requirement 9: Analysis Results Persistence

**User Story:** As a user, I want analysis results to be persisted, so that I can review duplicate pairs across sessions.

#### Acceptance Criteria

1. WHEN duplicate detection completes, THE System SHALL save the results to data/runs/<run_id>/results.json
2. WHEN the results endpoint is called, THE System SHALL return the latest simulation results from the runs directory
3. WHEN no simulation has been run, THE System SHALL return empty duplicates array and null summary
4. WHEN a simulation result is saved, THE System SHALL include run_id, timestamp, duplicates array, and summary statistics

### Requirement 10: Error Handling and Validation

**User Story:** As a user, I want clear error messages when operations fail, so that I can understand and fix issues.

#### Acceptance Criteria

1. WHEN a file upload fails due to invalid JSON, THE System SHALL return a 400 error with message "Invalid JSON file"
2. WHEN a file upload fails due to invalid schema, THE System SHALL return a 400 error with message describing the missing fields
3. WHEN a merge is attempted with missing winner_id or loser_id, THE System SHALL return a 400 error
4. WHEN a merge is attempted with non-existent account IDs, THE System SHALL return a 500 error with message "Winner or loser account not found"
5. WHEN an API endpoint fails, THE System SHALL return a JSON response with success: false and a descriptive message
6. WHEN the backend is unreachable, THE Frontend SHALL display a network error message
