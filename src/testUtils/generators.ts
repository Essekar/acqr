/**
 * Test data generators for property-based testing with fast-check
 * Feature: salesforce-integration-real-data
 */

import * as fc from 'fast-check';
import {
  SalesforceUser,
  SalesforceAccount,
  SalesforceContact,
  SalesforceOpportunity,
  CompanyDataset
} from '../types';

// Common data pools for realistic generation
const DOMAINS = [
  'acme.com', 'techcorp.io', 'globalinc.com', 'innovate.net', 'enterprise.biz',
  'solutions.com', 'systems.io', 'digital.com', 'cloud.tech', 'data.ai'
];

const INDUSTRIES = [
  'Technology', 'Finance', 'Healthcare', 'Manufacturing', 'Retail',
  'Education', 'Energy', 'Telecommunications', 'Transportation', 'Media'
];

const COUNTRIES = [
  'USA', 'Canada', 'UK', 'Germany', 'France', 'Japan', 'Australia', 'Brazil', 'India', 'China'
];

const SEGMENTS = ['Enterprise', 'Mid-Market', 'SMB', 'Startup'];

const REGIONS = ['North America', 'Europe', 'Asia Pacific', 'Latin America', 'Middle East'];

const ROLES = [
  'Account Executive', 'Sales Manager', 'VP Sales', 'Director', 'Sales Rep'
];

const STAGES = [
  'Prospecting', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'
];

const JOB_TITLES = [
  'CEO', 'CTO', 'CFO', 'VP Engineering', 'Director of Sales',
  'Product Manager', 'Software Engineer', 'Marketing Manager'
];

/**
 * Generate a random UUID-like string
 */
export const arbUuid = (): fc.Arbitrary<string> =>
  fc.string({ minLength: 32, maxLength: 32 }).map(str => {
    const hex = str.split('').map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join('').slice(0, 32);
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
  });

/**
 * Generate a random ISO 8601 date string
 */
export const arbIsoDate = (): fc.Arbitrary<string> =>
  fc.integer({ min: new Date('2020-01-01').getTime(), max: new Date('2024-12-31').getTime() })
    .map(timestamp => new Date(timestamp).toISOString());

/**
 * Generate a random email address
 */
export const arbEmail = (): fc.Arbitrary<string> =>
  fc.tuple(
    fc.stringMatching(/^[a-z]{3,10}$/),
    fc.stringMatching(/^[a-z]{3,10}$/),
    fc.constantFrom(...DOMAINS)
  ).map(([first, last, domain]) => `${first}.${last}@${domain}`);

/**
 * Generate a random company name
 */
export const arbCompanyName = (): fc.Arbitrary<string> =>
  fc.tuple(
    fc.constantFrom('Acme', 'Global', 'Tech', 'Digital', 'Cloud', 'Data', 'Smart', 'Innovative'),
    fc.constantFrom('Corp', 'Inc', 'Solutions', 'Systems', 'Technologies', 'Enterprises', 'Group')
  ).map(([prefix, suffix]) => `${prefix} ${suffix}`);

/**
 * Generate a random website URL
 */
export const arbWebsite = (): fc.Arbitrary<string> =>
  fc.constantFrom(...DOMAINS).map(domain => `https://www.${domain}`);

/**
 * Generate a random person name
 */
export const arbPersonName = (): fc.Arbitrary<string> =>
  fc.tuple(
    fc.constantFrom('John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Robert', 'Lisa'),
    fc.constantFrom('Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis')
  ).map(([first, last]) => `${first} ${last}`);

/**
 * Generate a SalesforceUser
 */
export const arbUser = (): fc.Arbitrary<SalesforceUser> =>
  fc.record({
    id: arbUuid(),
    name: arbPersonName(),
    email: arbEmail(),
    role: fc.constantFrom(...ROLES),
    region: fc.constantFrom(...REGIONS)
  });

/**
 * Generate a SalesforceAccount
 * @param sourceCompany - The source company for the account
 * @param ownerIds - Optional array of valid owner IDs to choose from
 */
export const arbAccount = (
  sourceCompany: 'CompanyA' | 'CompanyB' | 'MainCo' = 'CompanyA',
  ownerIds?: string[]
): fc.Arbitrary<SalesforceAccount> =>
  fc.record({
    id: arbUuid(),
    name: arbCompanyName(),
    website: fc.option(arbWebsite(), { nil: undefined }),
    domain: fc.option(fc.constantFrom(...DOMAINS), { nil: undefined }),
    billing_country: fc.constantFrom(...COUNTRIES),
    industry: fc.constantFrom(...INDUSTRIES),
    annual_revenue: fc.option(fc.integer({ min: 10000, max: 10000000 }), { nil: undefined }),
    segment: fc.option(fc.constantFrom(...SEGMENTS), { nil: undefined }),
    created_date: arbIsoDate(),
    owner_id: ownerIds ? fc.constantFrom(...ownerIds) : arbUuid(),
    source_company: fc.constant(sourceCompany)
  });

/**
 * Generate a SalesforceContact
 * @param accountIds - Optional array of valid account IDs to choose from
 */
export const arbContact = (accountIds?: string[]): fc.Arbitrary<SalesforceContact> =>
  fc.record({
    id: arbUuid(),
    account_id: accountIds ? fc.constantFrom(...accountIds) : arbUuid(),
    name: arbPersonName(),
    email: arbEmail(),
    title: fc.constantFrom(...JOB_TITLES)
  });

/**
 * Generate a SalesforceOpportunity
 * @param accountIds - Optional array of valid account IDs to choose from
 * @param ownerIds - Optional array of valid owner IDs to choose from
 */
export const arbOpportunity = (
  accountIds?: string[],
  ownerIds?: string[]
): fc.Arbitrary<SalesforceOpportunity> =>
  fc.record({
    id: arbUuid(),
    account_id: accountIds ? fc.constantFrom(...accountIds) : arbUuid(),
    name: fc.tuple(arbCompanyName(), fc.constantFrom('Deal', 'Project', 'Contract'))
      .map(([company, suffix]) => `${company} - ${suffix}`),
    stage: fc.constantFrom(...STAGES),
    amount: fc.integer({ min: 5000, max: 500000 }),
    close_date: arbIsoDate(),
    is_closed: fc.boolean(),
    owner_id: ownerIds ? fc.constantFrom(...ownerIds) : arbUuid()
  });

/**
 * Generate a complete CompanyDataset with referential integrity
 * @param sourceCompany - The source company for all accounts
 * @param options - Configuration options for dataset size
 */
export const arbCompanyDataset = (
  sourceCompany: 'CompanyA' | 'CompanyB' | 'MainCo' = 'CompanyA',
  options: {
    minUsers?: number;
    maxUsers?: number;
    minAccounts?: number;
    maxAccounts?: number;
    minContactsPerAccount?: number;
    maxContactsPerAccount?: number;
    minOpportunitiesPerAccount?: number;
    maxOpportunitiesPerAccount?: number;
  } = {}
): fc.Arbitrary<CompanyDataset> => {
  const {
    minUsers = 1,
    maxUsers = 10,
    minAccounts = 1,
    maxAccounts = 20,
    minContactsPerAccount = 0,
    maxContactsPerAccount = 5,
    minOpportunitiesPerAccount = 0,
    maxOpportunitiesPerAccount = 3
  } = options;

  return fc.tuple(
    // Generate users first
    fc.array(arbUser(), { minLength: minUsers, maxLength: maxUsers }),
    // Generate accounts count
    fc.integer({ min: minAccounts, max: maxAccounts })
  ).chain(([users, accountCount]) => {
    const userIds = users.map(u => u.id);
    
    // Generate accounts with valid owner IDs
    return fc.tuple(
      fc.constant(users),
      fc.array(arbAccount(sourceCompany, userIds), { minLength: accountCount, maxLength: accountCount })
    ).chain(([users, accounts]) => {
      const accountIds = accounts.map(a => a.id);
      
      // Generate contacts for each account
      const contactsArb = fc.array(
        fc.integer({ min: minContactsPerAccount, max: maxContactsPerAccount })
      ).chain(contactCounts =>
        fc.tuple(
          ...accounts.map((_, idx) =>
            fc.array(arbContact([accountIds[idx]]), {
              minLength: contactCounts[idx] || 0,
              maxLength: contactCounts[idx] || 0
            })
          )
        ).map(contactArrays => contactArrays.flat())
      );
      
      // Generate opportunities for each account
      const opportunitiesArb = fc.array(
        fc.integer({ min: minOpportunitiesPerAccount, max: maxOpportunitiesPerAccount })
      ).chain(oppCounts =>
        fc.tuple(
          ...accounts.map((_, idx) =>
            fc.array(arbOpportunity([accountIds[idx]], userIds), {
              minLength: oppCounts[idx] || 0,
              maxLength: oppCounts[idx] || 0
            })
          )
        ).map(oppArrays => oppArrays.flat())
      );
      
      return fc.tuple(
        fc.constant(users),
        fc.constant(accounts),
        contactsArb,
        opportunitiesArb
      ).map(([users, accounts, contacts, opportunities]) => ({
        users,
        accounts,
        contacts,
        opportunities
      }));
    });
  });
};

/**
 * Generate a pair of accounts with similar properties (for duplicate testing)
 * @param sourceA - Source company for first account
 * @param sourceB - Source company for second account
 * @param similarity - How similar the accounts should be (0-1)
 */
export const arbSimilarAccountPair = (
  sourceA: 'CompanyA' | 'CompanyB' = 'CompanyA',
  sourceB: 'CompanyA' | 'CompanyB' = 'CompanyB',
  similarity: number = 0.9
): fc.Arbitrary<[SalesforceAccount, SalesforceAccount]> => {
  return arbAccount(sourceA).chain(accountA => {
    // Generate a similar account based on similarity parameter
    const shouldMatchDomain = Math.random() < similarity;
    const shouldMatchName = Math.random() < similarity;
    const shouldMatchIndustry = Math.random() < similarity;
    
    return fc.record({
      id: arbUuid(),
      name: shouldMatchName ? fc.constant(accountA.name) : arbCompanyName(),
      website: shouldMatchDomain && accountA.website 
        ? fc.constant(accountA.website) 
        : fc.option(arbWebsite(), { nil: undefined }),
      domain: shouldMatchDomain && accountA.domain
        ? fc.constant(accountA.domain)
        : fc.option(fc.constantFrom(...DOMAINS), { nil: undefined }),
      billing_country: fc.constantFrom(...COUNTRIES),
      industry: shouldMatchIndustry ? fc.constant(accountA.industry) : fc.constantFrom(...INDUSTRIES),
      annual_revenue: fc.option(fc.integer({ min: 10000, max: 10000000 }), { nil: undefined }),
      segment: fc.option(fc.constantFrom(...SEGMENTS), { nil: undefined }),
      created_date: arbIsoDate(),
      owner_id: arbUuid(),
      source_company: fc.constant(sourceB)
    }).map(accountB => [accountA, accountB]);
  });
};
