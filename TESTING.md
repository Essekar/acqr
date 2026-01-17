# Property-Based Testing Infrastructure

This document describes the property-based testing infrastructure for the Salesforce Post-Acquisition Integration system.

## Overview

The system uses **fast-check** for property-based testing, which automatically generates hundreds of test cases to verify that properties hold across all valid inputs. This complements traditional unit tests by testing universal properties rather than specific examples.

## Configuration

### Test Framework
- **Library**: Jest with ts-jest
- **Property Testing**: fast-check v4.5.3
- **Minimum Iterations**: 100 runs per property test (configured in setupTests.ts)

### Running Tests

**Frontend:**
```bash
npm test                 # Run all tests
npm run test:watch       # Run tests in watch mode
npm run test:coverage    # Run tests with coverage report
```

**Backend:**
```bash
cd server
npm test                 # Run all tests
npm run test:watch       # Run tests in watch mode
npm run test:coverage    # Run tests with coverage report
```

## Test Data Generators

The `testUtils/generators.ts` module provides fast-check arbitraries for generating random Salesforce data:

### Basic Generators

- **`arbUuid()`**: Generates UUID-like strings
- **`arbIsoDate()`**: Generates ISO 8601 date strings
- **`arbEmail()`**: Generates valid email addresses
- **`arbCompanyName()`**: Generates realistic company names
- **`arbWebsite()`**: Generates website URLs

### Entity Generators

- **`arbUser()`**: Generates SalesforceUser objects
- **`arbAccount(sourceCompany, ownerIds?)`**: Generates SalesforceAccount objects
- **`arbContact(accountIds?)`**: Generates SalesforceContact objects
- **`arbOpportunity(accountIds?, ownerIds?)`**: Generates SalesforceOpportunity objects

### Dataset Generators

- **`arbCompanyDataset(sourceCompany, options?)`**: Generates complete CompanyDataset with referential integrity
  - Options:
    - `minUsers`, `maxUsers`: Control number of users (default: 1-10)
    - `minAccounts`, `maxAccounts`: Control number of accounts (default: 1-20)
    - `minContactsPerAccount`, `maxContactsPerAccount`: Control contacts per account (default: 0-5)
    - `minOpportunitiesPerAccount`, `maxOpportunitiesPerAccount`: Control opportunities per account (default: 0-3)

- **`arbSimilarAccountPair(sourceA, sourceB, similarity)`**: Generates pairs of similar accounts for duplicate testing
  - `similarity`: 0-1 value controlling how similar the accounts should be

### Example Usage

```typescript
import * as fc from 'fast-check';
import { arbCompanyDataset, arbAccount } from './testUtils/generators';

// Property test: uploaded dataset counts match array lengths
test('uploaded dataset counts match array lengths', () => {
  fc.assert(
    fc.property(
      arbCompanyDataset('CompanyA'),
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

## Referential Integrity

The dataset generators maintain referential integrity:

1. **Account owners**: All `account.owner_id` values reference valid user IDs
2. **Contact accounts**: All `contact.account_id` values reference valid account IDs
3. **Opportunity accounts**: All `opportunity.account_id` values reference valid account IDs
4. **Opportunity owners**: All `opportunity.owner_id` values reference valid user IDs

This ensures generated test data is realistic and valid for testing the full system.

## Property Test Format

All property tests must follow this format:

```typescript
// Feature: salesforce-integration-real-data, Property {number}: {property_name}
test('property description', () => {
  fc.assert(
    fc.property(
      // arbitraries
      (generatedData) => {
        // test assertions
      }
    ),
    { numRuns: 100 }
  );
});
```

## Test Organization

```
src/
├── testUtils/
│   ├── generators.ts       # Fast-check arbitraries
│   └── generators.test.ts  # Tests for generators
├── setupTests.ts           # Jest setup (configures fast-check)
└── [feature]/
    ├── [feature].test.ts   # Unit tests
    └── [feature].property.test.ts  # Property tests

server/src/
├── testUtils/
│   ├── generators.ts       # Fast-check arbitraries
│   └── generators.test.ts  # Tests for generators
├── setupTests.ts           # Jest setup (configures fast-check)
└── [feature].test.ts       # Unit and property tests
```

## Best Practices

1. **Use property tests for universal properties**: Test behaviors that should hold for all valid inputs
2. **Use unit tests for specific examples**: Test edge cases and specific scenarios
3. **Maintain referential integrity**: Use the provided generators to ensure valid test data
4. **Run with minimum 100 iterations**: This is configured globally in setupTests.ts
5. **Tag tests with property numbers**: Reference the design document property being tested
6. **Keep tests focused**: Each property test should verify one property

## Verification

To verify the testing infrastructure is working:

```bash
# Frontend
npm test -- testUtils/generators.test.ts

# Backend
cd server
npm test -- testUtils/generators.test.ts
```

Both test suites should pass with 100 iterations per property test.

## Next Steps

With the infrastructure in place, you can now:

1. Write property tests for upload validation (Property 1, 2)
2. Write property tests for duplicate detection algorithms (Properties 3-8)
3. Write property tests for merge operations (Properties 9-13)
4. Write property tests for chat query grounding (Properties 14-17)
5. Write property tests for frontend data binding (Property 18)
6. Write property tests for simulation persistence (Property 19)
7. Write property tests for error handling (Property 20)

See the design document for the complete list of properties to test.
