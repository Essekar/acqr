# Design Document

## Overview

The Salesforce Post-Acquisition Integration system is a full-stack application that enables merging two Salesforce organizations into a unified canonical organization. The system uses JSON files as the source of truth (no database), implements real duplicate detection algorithms, and ensures zero mock data exists anywhere in the application.

The architecture follows a client-server model with a React frontend and Express backend. All data flows from JSON files → Backend API → Frontend UI, ensuring complete traceability and no hardcoded mock states.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (React)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Connect    │  │  Analyze &   │  │   MainCo     │      │
│  │  Companies   │  │    Merge     │  │     View     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                          │                                   │
│                          │ HTTP/JSON                         │
└──────────────────────────┼───────────────────────────────────┘
                           │
┌──────────────────────────┼───────────────────────────────────┐
│                    Backend (Express)                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Upload     │  │  Simulation  │  │    Merge     │      │
│  │   Handler    │  │    Engine    │  │    Engine    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│  ┌──────────────┐  ┌──────────────┐                        │
│  │     Chat     │  │     Data     │                        │
│  │    Engine    │  │    Store     │                        │
│  └──────────────┘  └──────────────┘                        │
│                          │                                   │
└──────────────────────────┼───────────────────────────────────┘
                           │
┌──────────────────────────┼───────────────────────────────────┐
│                   JSON File Storage                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  companyA    │  │  companyB    │  │   mainco     │      │
│  │    .json     │  │    .json     │  │    .json     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│  ┌──────────────┐  ┌──────────────┐                        │
│  │  decisions   │  │    runs/     │                        │
│  │    .json     │  │  <run_id>/   │                        │
│  └──────────────┘  └──────────────┘                        │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

1. **Upload Flow**: User uploads JSON → Backend validates schema → Persists to data/ → Returns counts
2. **Analysis Flow**: User triggers analysis → Backend loads datasets → Runs duplicate detection → Saves results → Returns summary
3. **Merge Flow**: User approves merge → Backend updates mainco.json → Reattaches children → Records decision → Returns success
4. **Query Flow**: User submits chat query → Backend parses intent → Queries data files → Returns grounded answer

## Components and Interfaces

### Backend Components

#### 1. Upload Handler (server/src/index.ts)

**Responsibilities:**
- Accept multipart file uploads
- Validate JSON syntax
- Validate schema structure
- Persist to data directory
- Return dataset counts

**Interface:**
```typescript
POST /api/upload?company=CompanyA|CompanyB
Content-Type: multipart/form-data
Body: { file: File }

Response: {
  success: boolean;
  message: string;
  counts?: {
    users: number;
    accounts: number;
    contacts: number;
    opportunities: number;
  };
}
```

**Validation Rules:**
- File must be valid JSON
- Must contain: users[], accounts[], contacts[], opportunities[]
- May be wrapped in array with json property: [{ json: {...} }]
- Or direct object: { users: [], accounts: [], ... }

#### 2. Status Handler (server/src/index.ts)

**Responsibilities:**
- Check existence of dataset files
- Load and count records
- Return status for both companies

**Interface:**
```typescript
GET /api/status

Response: {
  companyA: {
    exists: boolean;
    counts: {
      accounts: number;
      contacts: number;
      opportunities: number;
      users: number;
    } | null;
  };
  companyB: {
    exists: boolean;
    counts: {
      accounts: number;
      contacts: number;
      opportunities: number;
      users: number;
    } | null;
  };
}
```

#### 3. Simulation Engine (server/src/simulationEngine.ts)

**Responsibilities:**
- Compare all CompanyA accounts with CompanyB accounts
- Calculate domain matches and name similarity
- Detect field conflicts
- Classify pairs into buckets
- Determine winners
- Persist results

**Key Algorithms:**

**Domain Extraction:**
```typescript
extractDomain(account: Account): string | null {
  if (account.domain) return account.domain.toLowerCase();
  if (account.website) {
    return account.website
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .replace(/\/$/, '');
  }
  return null;
}
```

**Name Similarity (Levenshtein Distance):**
```typescript
stringSimilarity(str1: string, str2: string): number {
  const distance = levenshteinDistance(str1, str2);
  const longer = Math.max(str1.length, str2.length);
  return (longer - distance) / longer;
}
```

**Conflict Detection:**
```typescript
detectConflicts(accountA: Account, accountB: Account): Conflict[] {
  const conflicts = [];
  if (accountA.owner_id !== accountB.owner_id) {
    conflicts.push({ field: 'owner', winner_value: accountA.owner_id, loser_value: accountB.owner_id });
  }
  // Check billing_country, industry, segment
  return conflicts;
}
```

**Classification Logic:**
```typescript
classifyPair(accountA: Account, accountB: Account): Duplicate | null {
  const domainMatch = extractDomain(accountA) === extractDomain(accountB);
  const nameSimilarity = stringSimilarity(accountA.name, accountB.name);
  const conflicts = detectConflicts(accountA, accountB);
  
  if (domainMatch && nameSimilarity >= 0.85) {
    if (conflicts.length === 0 || (conflicts.length === 1 && conflicts[0].field === 'owner')) {
      return { bucket: 'AUTO_MERGE', confidence: 0.95, ... };
    } else {
      return { bucket: 'NEEDS_HUMAN', confidence: 0.85, ... };
    }
  } else if (domainMatch) {
    return { bucket: 'NEEDS_HUMAN', confidence: 0.75, ... };
  } else if (nameSimilarity >= 0.88) {
    return { bucket: 'NEEDS_HUMAN', confidence: 0.70, ... };
  } else if (confidence < 0.30) {
    return null; // Don't return low-confidence rejects
  } else {
    return { bucket: 'REJECT', confidence: 0.55, ... };
  }
}
```

**Winner Selection:**
```typescript
determineWinner(accountA: Account, accountB: Account): Winner {
  const revenueA = accountA.annual_revenue || 0;
  const revenueB = accountB.annual_revenue || 0;
  
  // Prefer higher revenue (>10% difference)
  if (revenueA > revenueB * 1.1) {
    return { winnerId: accountA.id, explanation: 'Higher ARR' };
  }
  
  // Prefer more opportunities
  const oppsA = getOpportunitiesByAccountId(accountA.id).length;
  const oppsB = getOpportunitiesByAccountId(accountB.id).length;
  if (oppsA > oppsB) {
    return { winnerId: accountA.id, explanation: 'More opportunities' };
  }
  
  // Prefer newer record
  if (accountA.created_date > accountB.created_date) {
    return { winnerId: accountA.id, explanation: 'More recent activity' };
  }
  
  return { winnerId: accountB.id, explanation: 'More recent activity' };
}
```

**Interface:**
```typescript
POST /api/analyze

Response: {
  success: boolean;
  run_id: string;
  summary: {
    total_pairs: number;
    auto_merge: number;
    needs_human: number;
    reject: number;
  };
}
```

#### 4. Merge Engine (server/src/mergeEngine.ts)

**Responsibilities:**
- Merge loser account into winner
- Reattach child contacts and opportunities
- Update mainco.json
- Mark loser as merged
- Persist users to mainco

**Merge Algorithm:**
```typescript
mergeAccounts(winnerId: string, loserId: string): void {
  // 1. Find winner and loser accounts
  const winner = findAccountById(winnerId);
  const loser = findAccountById(loserId);
  
  // 2. Create/update merged account in MainCo
  const mergedAccount = {
    ...winner,
    source_company: 'MainCo',
    merged_from: [...(winner.merged_from || []), loserId]
  };
  
  // 3. Add to mainco.accounts
  if (existingIndex >= 0) {
    mainco.accounts[existingIndex].merged_from.push(loserId);
  } else {
    mainco.accounts.push(mergedAccount);
  }
  
  // 4. Mark loser as merged
  loser.merged_into = winnerId;
  
  // 5. Reattach loser's contacts to winner
  const loserContacts = getContactsByAccountId(loserId);
  for (const contact of loserContacts) {
    mainco.contacts.push({ ...contact, account_id: winnerId });
  }
  
  // 6. Reattach loser's opportunities to winner
  const loserOpps = getOpportunitiesByAccountId(loserId);
  for (const opp of loserOpps) {
    mainco.opportunities.push({ ...opp, account_id: winnerId });
  }
  
  // 7. Copy users to mainco
  for (const user of allUsers) {
    if (!mainco.users.find(u => u.id === user.id)) {
      mainco.users.push(user);
    }
  }
  
  // 8. Save mainco.json
  saveMainCo(mainco);
}
```

**Interface:**
```typescript
POST /api/merge
Body: {
  winner_id: string;
  loser_id: string;
  mode: 'auto' | 'manual' | 'reviewed';
}

Response: {
  success: boolean;
  message: string;
  merged_id: string;
  timestamp: string;
}
```

#### 5. Chat Engine (server/src/chatEngine.ts)

**Responsibilities:**
- Parse user intent from natural language
- Query data files based on intent
- Return grounded answers with data

**Intent Types:**
1. **Duplicates Query**: "duplicates for <domain/account>"
2. **Ownership Query**: "who owns <account>"
3. **Merge History Query**: "what got merged into <account>"

**Intent Parsing:**
```typescript
parseIntent(message: string): Intent {
  const lower = message.toLowerCase();
  
  if (lower.includes('duplicate')) {
    const domainMatch = lower.match(/for\s+([a-z0-9.-]+\.[a-z]{2,})/i);
    const accountMatch = lower.match(/for\s+([a-z0-9\s]+)(?:\s|$)/i);
    return { type: 'duplicates', params: { search: domainMatch || accountMatch } };
  }
  
  if (lower.includes('who owns') || lower.includes('opportunities')) {
    const accountMatch = lower.match(/(?:owns?|for)\s+([a-z0-9\s]+?)(?:\s+(?:and|after|what|opport)|$)/i);
    return { type: 'ownership', params: { account: accountMatch } };
  }
  
  if (lower.includes('merged into')) {
    const accountMatch = lower.match(/into\s+([a-z0-9\s]+?)(?:\s+(?:and|why)|$)/i);
    return { type: 'merge_history', params: { account: accountMatch } };
  }
  
  return { type: 'unknown', params: {} };
}
```

**Account Lookup:**
```typescript
findAccount(searchTerm: string): Account | null {
  const term = searchTerm.toLowerCase();
  
  // Try exact name match
  let account = allAccounts.find(acc => acc.name.toLowerCase() === term);
  if (account) return account;
  
  // Try partial name match
  account = allAccounts.find(acc => acc.name.toLowerCase().includes(term));
  if (account) return account;
  
  // Try domain match
  account = allAccounts.find(acc => {
    const domain = acc.domain?.toLowerCase() || acc.website?.toLowerCase() || '';
    return domain.includes(term) || term.includes(domain);
  });
  if (account) return account;
  
  // Try ID match
  account = allAccounts.find(acc => acc.id.toLowerCase() === term);
  return account || null;
}
```

**Interface:**
```typescript
POST /api/chat
Body: {
  message: string;
}

Response: {
  answer: string;
  data?: unknown;
}
```

#### 6. Data Store (server/src/dataStore.ts)

**Responsibilities:**
- Load JSON files from data directory
- Parse array-wrapped or direct format
- Provide query methods
- Save updated data

**Key Methods:**
```typescript
class DataStore {
  loadCompanyA(): CompanyDataset;
  loadCompanyB(): CompanyDataset;
  loadMainCo(): CompanyDataset;
  loadDecisions(): DecisionsData;
  loadLatestSimulation(): SimulationResult | null;
  
  getAccountById(id: string): Account | undefined;
  getAccountsByCompany(company: string): Account[];
  getContactsByAccountId(accountId: string): Contact[];
  getOpportunitiesByAccountId(accountId: string): Opportunity[];
  
  saveMainCo(data: CompanyDataset): void;
  addDecision(decision: MergeDecision): void;
  saveSimulationResult(result: SimulationResult): void;
  
  reload(): void;
}
```

### Frontend Components

#### 1. MergeWorkflow Component (src/components/MergeWorkflow.tsx)

**Responsibilities:**
- Manage application state
- Coordinate API calls
- Render three-tab interface
- Handle user interactions

**State Management:**
```typescript
interface State {
  status: Status | null;
  uploadingA: boolean;
  uploadingB: boolean;
  analyzing: boolean;
  results: AnalysisResults | null;
  mainCoAccounts: MainCoAccount[];
  chatMessage: string;
  chatResponse: string;
  chatLoading: boolean;
}
```

**Key Methods:**
```typescript
fetchStatus(): Promise<void>;
handleFileUpload(company: 'CompanyA' | 'CompanyB', file: File): Promise<void>;
handleAnalyze(): Promise<void>;
fetchResults(): Promise<void>;
fetchMainCo(): Promise<void>;
handleMerge(winnerId: string, loserId: string, mode: string): Promise<void>;
handleChat(): Promise<void>;
```

#### 2. Tab 1: Connect Companies

**Displays:**
- Upload buttons for CompanyA and CompanyB
- Dataset counts when data exists
- Empty state when no data exists
- Upload progress indicators

**Data Binding:**
- Calls `GET /api/status` on mount
- Displays `status.companyA.counts` or empty state
- Displays `status.companyB.counts` or empty state
- Refreshes status after successful upload

#### 3. Tab 2: Analyze & Merge

**Displays:**
- Run Analysis button
- Analysis summary (total pairs, auto_merge, needs_human, reject)
- Duplicate pairs table with confidence, reasons, conflicts
- Merge action buttons (Auto Merge, Approve Merge)
- Chat query interface

**Data Binding:**
- Calls `POST /api/analyze` when button clicked
- Calls `GET /api/results/latest` to fetch results
- Displays `results.duplicates` in table
- Calls `POST /api/merge` when merge button clicked
- Calls `POST /api/chat` when query submitted

#### 4. Tab 3: MainCo View

**Displays:**
- Load MainCo Accounts button
- Table of canonical accounts
- Merged children count badges

**Data Binding:**
- Calls `GET /api/mainco/accounts` when button clicked
- Displays `mainCoAccounts` in table
- Shows `merged_children_count` badges

## Data Models

### Account
```typescript
interface SalesforceAccount {
  id: string;                    // UUID
  name: string;                  // Account name
  website?: string;              // Website URL
  domain?: string;               // Domain (e.g., "acme.com")
  billing_country: string;       // Country code
  industry: string;              // Industry category
  annual_revenue?: number;       // Annual revenue in dollars
  segment?: string;              // Customer segment
  created_date: string;          // ISO 8601 timestamp
  owner_id: string;              // User ID
  source_company: 'CompanyA' | 'CompanyB' | 'MainCo';
  merged_into?: string;          // ID of account this was merged into
  merged_from?: string[];        // IDs of accounts merged into this one
}
```

### Contact
```typescript
interface SalesforceContact {
  id: string;                    // UUID
  account_id: string;            // Parent account ID
  name: string;                  // Contact name
  email: string;                 // Email address
  title: string;                 // Job title
}
```

### Opportunity
```typescript
interface SalesforceOpportunity {
  id: string;                    // UUID
  account_id: string;            // Parent account ID
  name: string;                  // Opportunity name
  stage: string;                 // Sales stage
  amount: number;                // Deal amount in dollars
  close_date: string;            // Expected close date
  is_closed: boolean;            // Whether closed
  owner_id: string;              // User ID
}
```

### User
```typescript
interface SalesforceUser {
  id: string;                    // UUID
  name: string;                  // User name
  email: string;                 // Email address
  role: string;                  // Job role
  region: string;                // Geographic region
}
```

### Duplicate
```typescript
interface Duplicate {
  id: string;                    // UUID for this duplicate record
  pair_id: string;               // "{accountA_id}_{accountB_id}"
  accountA_id: string;           // First account ID
  accountB_id: string;           // Second account ID
  winner_id: string;             // Selected winner ID
  loser_id: string;              // Selected loser ID
  bucket: 'AUTO_MERGE' | 'NEEDS_HUMAN' | 'REJECT';
  confidence: number;            // 0.0 to 1.0
  reasons: string[];             // Human-readable reasons
  conflicts: DuplicateConflict[]; // Detected conflicts
  recommended_action: 'auto_merge' | 'needs_review' | 'reject';
  suggested_winner?: string;     // Same as winner_id
  winner_explanation?: string;   // Why this winner was chosen
  winner_data?: SalesforceAccount; // Full winner account
  loser_data?: SalesforceAccount;  // Full loser account
}
```

### DuplicateConflict
```typescript
interface DuplicateConflict {
  field: string;                 // Field name (e.g., "owner", "billing_country")
  winner_value: string;          // Value from winner
  loser_value: string;           // Value from loser
}
```

### SimulationResult
```typescript
interface SimulationResult {
  run_id: string;                // "sim_{timestamp}"
  timestamp: string;             // ISO 8601 timestamp
  duplicates: Duplicate[];       // All duplicate pairs
  summary: {
    total_pairs: number;
    auto_merge: number;
    needs_human: number;
    reject: number;
  };
}
```

### MergeDecision
```typescript
interface MergeDecision {
  pair_id: string;               // "{winner_id}_{loser_id}"
  decision_type: 'merge' | 'reject';
  winner_id?: string;            // Present for merge decisions
  loser_id?: string;             // Present for merge decisions
  mode?: 'auto' | 'manual' | 'reviewed';
  timestamp: string;             // ISO 8601 timestamp
  user?: string;                 // User who made decision (optional)
}
```

### CompanyDataset
```typescript
interface CompanyDataset {
  users: SalesforceUser[];
  accounts: SalesforceAccount[];
  contacts: SalesforceContact[];
  opportunities: SalesforceOpportunity[];
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property 1: Upload Validation Round Trip

*For any* valid CompanyDataset with users, accounts, contacts, and opportunities arrays, uploading the dataset then retrieving status should return counts that exactly match the array lengths.

**Validates: Requirements 1.3, 1.4, 2.2**

### Property 2: Invalid Upload Rejection

*For any* JSON file that is either syntactically invalid or missing required schema fields (users, accounts, contacts, opportunities), the upload endpoint should reject it with a 400 error and descriptive message.

**Validates: Requirements 1.1, 1.2, 1.5, 1.6, 10.1, 10.2**

### Property 3: Domain Extraction Consistency

*For any* SalesforceAccount, extracting the domain should return the same result regardless of whether the domain is in the domain field or extracted from the website field, and the extraction should normalize by removing protocol, www prefix, and trailing slashes.

**Validates: Requirements 3.2**

### Property 4: Name Similarity Symmetry

*For any* two account names, the Levenshtein-based similarity score should be symmetric (similarity(A, B) = similarity(B, A)) and should return 1.0 for identical names and 0.0 for completely different names.

**Validates: Requirements 3.3**

### Property 5: Conflict Detection Completeness

*For any* two accounts being compared, if they differ in owner_id, billing_country, industry, or segment, those differences should appear in the conflicts array with the correct field name and values.

**Validates: Requirements 3.4**

### Property 6: Classification Correctness

*For any* pair of accounts from different companies, the classification bucket (AUTO_MERGE, NEEDS_HUMAN, REJECT) should be determined by: (1) AUTO_MERGE if exact domain match AND name similarity >= 85% AND (zero conflicts OR only owner conflict), (2) NEEDS_HUMAN if exact domain match with multiple conflicts OR high name similarity without domain match, (3) REJECT or null otherwise.

**Validates: Requirements 3.5, 3.6, 3.7, 3.8, 3.9**

### Property 7: Winner Selection Hierarchy

*For any* duplicate pair, the winner should be selected by: (1) higher annual_revenue if difference > 10%, else (2) more opportunities, else (3) more recent created_date, and the winner_explanation should describe which criterion was used.

**Validates: Requirements 4.1, 4.2, 4.3, 4.4**

### Property 8: Duplicate Pair Completeness

*For any* duplicate pair returned by the simulation, it should contain winner_id, loser_id, confidence score, reasons array, conflicts array, and winner_explanation.

**Validates: Requirements 3.10, 4.4, 4.5**

### Property 9: Merge Operation Atomicity

*For any* merge operation with valid winner_id and loser_id, after the merge: (1) winner account exists in mainco.json, (2) loser account has merged_into = winner_id, (3) loser_id is in winner.merged_from, (4) all loser contacts have account_id = winner_id in mainco, (5) all loser opportunities have account_id = winner_id in mainco, (6) a decision record exists in decisions.json.

**Validates: Requirements 5.1, 5.2, 5.3, 5.4, 5.5, 5.6**

### Property 10: User Deduplication in MainCo

*For any* merge operation, after copying users from both companies to mainco, no user ID should appear more than once in mainco.users.

**Validates: Requirements 5.7**

### Property 11: Decision Persistence Structure

*For any* merge decision, the decision record should contain pair_id, decision_type='merge', winner_id, loser_id, and timestamp; for any reject decision, the record should contain pair_id, decision_type='reject', and timestamp.

**Validates: Requirements 6.1, 6.2**

### Property 12: Idempotency of Duplicate Detection

*For any* pair of accounts, if a reject decision exists for that pair_id, the pair should not appear in subsequent simulation results; if an account has merged_into set, it should not appear in any new duplicate pairs.

**Validates: Requirements 6.3, 6.4**

### Property 13: Merged From Array Uniqueness

*For any* account in mainco, the merged_from array should not contain duplicate IDs even if the same pair is merged multiple times.

**Validates: Requirements 6.5**

### Property 14: Chat Query Grounding - Duplicates

*For any* account with duplicate pairs in the simulation results, querying "duplicates for <domain>" or "duplicates for <account name>" should return all duplicate pairs where that account is either accountA or accountB, with confidence scores and reasons from the simulation.

**Validates: Requirements 7.1, 7.2**

### Property 15: Chat Query Grounding - Ownership

*For any* account, querying "who owns <account>" should return the owner's name, role, and region from the users data, plus all opportunities where is_closed=false with their stage, amount, and close_date.

**Validates: Requirements 7.3, 7.4**

### Property 16: Chat Query Grounding - Merge History

*For any* account in mainco with merged_from array, querying "what got merged into <account>" should return all accounts in merged_from with their reasons and confidence scores from the simulation results.

**Validates: Requirements 7.5, 7.6**

### Property 17: Account Lookup Flexibility

*For any* account, the chat engine should be able to find it by: (1) exact name match, (2) partial name match, (3) domain match, or (4) ID match, trying each method in order until a match is found.

**Validates: Requirements 7.7**

### Property 18: Frontend Data Binding - No Mock Data

*For any* UI component rendering dataset counts, duplicate pairs, or mainco accounts, the displayed data should come directly from API responses with no hardcoded mock arrays or fallback data.

**Validates: Requirements 8.4**

### Property 19: Simulation Result Persistence

*For any* completed simulation, the results should be saved to data/runs/<run_id>/results.json with run_id, timestamp, duplicates array, and summary statistics; calling the results endpoint should return the most recent simulation by timestamp.

**Validates: Requirements 9.1, 9.2, 9.4**

### Property 20: Error Response Structure

*For any* API endpoint that encounters an error, the response should be JSON with success: false and a descriptive message field explaining the error.

**Validates: Requirements 10.5**

## Error Handling

### Upload Errors

**Invalid JSON Syntax:**
- Return 400 status code
- Response: `{ success: false, message: "Invalid JSON file" }`
- Clean up temporary uploaded file

**Invalid Schema:**
- Return 400 status code
- Response: `{ success: false, message: "Invalid dataset schema. Expected: { users, accounts, contacts, opportunities }" }`
- Clean up temporary uploaded file

**Missing Company Parameter:**
- Return 400 status code
- Response: `{ success: false, message: 'Query parameter "company" must be CompanyA or CompanyB' }`

**File System Errors:**
- Return 500 status code
- Response: `{ success: false, message: <error.message> }`
- Clean up temporary file if it exists

### Merge Errors

**Missing Required Parameters:**
- Return 400 status code
- Response: `{ success: false, message: "winner_id and loser_id are required" }`

**Account Not Found:**
- Return 500 status code
- Response: `{ success: false, message: "Winner or loser account not found" }`

**File System Errors:**
- Return 500 status code
- Response: `{ success: false, message: <error.message> }`

### Chat Errors

**Missing Message:**
- Return 400 status code
- Response: `{ error: "message is required" }`

**Query Processing Errors:**
- Return 500 status code
- Response: `{ error: <error.message>, answer: "An error occurred while processing your query." }`

### Frontend Error Handling

**Network Errors:**
- Display user-friendly error message
- Log error to console
- Do not crash the application

**API Errors:**
- Display error message from API response
- Show alert or toast notification
- Allow user to retry operation

**Empty States:**
- When no data exists, show empty state message
- Provide guidance on next steps (e.g., "Upload datasets to begin")
- Do not show loading spinners indefinitely

## Testing Strategy

### Dual Testing Approach

This system requires both unit tests and property-based tests for comprehensive coverage:

**Unit Tests** focus on:
- Specific examples of valid and invalid uploads
- Edge cases (empty datasets, missing fields, malformed JSON)
- Error conditions (network failures, file system errors)
- Integration points (API endpoints, file persistence)
- UI interactions (button clicks, form submissions)

**Property-Based Tests** focus on:
- Universal properties across all valid inputs
- Algorithm correctness (Levenshtein distance, domain extraction, classification logic)
- Data integrity (merge operations, child reattachment, deduplication)
- Idempotency (repeated merges, rejected pairs)
- Round-trip properties (upload → retrieve, serialize → deserialize)

### Property-Based Testing Configuration

**Library Selection:**
- **Backend (TypeScript/Node.js)**: Use `fast-check` library
- **Frontend (TypeScript/React)**: Use `fast-check` library with React Testing Library

**Test Configuration:**
- Minimum 100 iterations per property test
- Each test must reference its design document property
- Tag format: `// Feature: salesforce-integration-real-data, Property {number}: {property_text}`

**Example Property Test Structure:**
```typescript
import fc from 'fast-check';

// Feature: salesforce-integration-real-data, Property 1: Upload Validation Round Trip
test('uploaded dataset counts match array lengths', () => {
  fc.assert(
    fc.property(
      fc.record({
        users: fc.array(fc.record({ id: fc.uuid(), name: fc.string(), ... })),
        accounts: fc.array(fc.record({ id: fc.uuid(), name: fc.string(), ... })),
        contacts: fc.array(fc.record({ id: fc.uuid(), account_id: fc.uuid(), ... })),
        opportunities: fc.array(fc.record({ id: fc.uuid(), account_id: fc.uuid(), ... }))
      }),
      async (dataset) => {
        const uploadResponse = await uploadDataset('CompanyA', dataset);
        const statusResponse = await getStatus();
        
        expect(statusResponse.companyA.counts.users).toBe(dataset.users.length);
        expect(statusResponse.companyA.counts.accounts).toBe(dataset.accounts.length);
        expect(statusResponse.companyA.counts.contacts).toBe(dataset.contacts.length);
        expect(statusResponse.companyA.counts.opportunities).toBe(dataset.opportunities.length);
      }
    ),
    { numRuns: 100 }
  );
});
```

### Unit Test Coverage

**Backend Unit Tests:**
- Upload endpoint with valid/invalid JSON
- Status endpoint with existing/missing files
- Simulation engine classification logic
- Merge engine account merging
- Chat engine intent parsing and account lookup
- Data store file loading and saving

**Frontend Unit Tests:**
- File upload interaction
- Status display and empty states
- Analysis results rendering
- Merge button actions
- Chat query submission
- Error message display

### Integration Tests

**End-to-End Workflows:**
1. Upload CompanyA → Upload CompanyB → Run Analysis → View Results
2. Run Analysis → Merge Pair → Verify MainCo → Query Chat
3. Reject Pair → Run Analysis Again → Verify Pair Absent
4. Upload Invalid JSON → Verify Error → Upload Valid JSON → Verify Success

**API Integration:**
- Test all endpoints with real HTTP requests
- Verify response formats match TypeScript interfaces
- Test error responses for invalid inputs
- Verify file system persistence

### Test Data Generation

**For Property Tests:**
- Generate random valid datasets with varying sizes
- Generate random account pairs with different similarity scores
- Generate random conflicts (owner, country, industry, segment)
- Generate random merge scenarios with contacts and opportunities

**For Unit Tests:**
- Use fixed example datasets for reproducibility
- Include edge cases (empty arrays, null values, missing fields)
- Include boundary cases (similarity = 0.85, revenue difference = 10%)

### Continuous Testing

**Pre-commit Hooks:**
- Run unit tests before allowing commits
- Run linting and type checking

**CI/CD Pipeline:**
- Run all unit tests on every push
- Run property tests on pull requests
- Run integration tests before deployment

**Manual Testing:**
- Test with real Salesforce export data
- Test with large datasets (1000+ accounts)
- Test UI responsiveness and error handling
- Test across different browsers
