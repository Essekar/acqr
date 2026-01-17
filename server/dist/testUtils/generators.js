"use strict";
/**
 * Test data generators for property-based testing with fast-check
 * Feature: salesforce-integration-real-data
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.arbSimilarAccountPair = exports.arbCompanyDataset = exports.arbOpportunity = exports.arbContact = exports.arbAccount = exports.arbUser = exports.arbPersonName = exports.arbWebsite = exports.arbCompanyName = exports.arbEmail = exports.arbIsoDate = exports.arbUuid = void 0;
const fc = __importStar(require("fast-check"));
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
const arbUuid = () => fc.string({ minLength: 32, maxLength: 32 }).map(str => {
    const hex = str.split('').map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join('').slice(0, 32);
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
});
exports.arbUuid = arbUuid;
/**
 * Generate a random ISO 8601 date string
 */
const arbIsoDate = () => fc.integer({ min: new Date('2020-01-01').getTime(), max: new Date('2024-12-31').getTime() })
    .map(timestamp => new Date(timestamp).toISOString());
exports.arbIsoDate = arbIsoDate;
/**
 * Generate a random email address
 */
const arbEmail = () => fc.tuple(fc.stringMatching(/^[a-z]{3,10}$/), fc.stringMatching(/^[a-z]{3,10}$/), fc.constantFrom(...DOMAINS)).map(([first, last, domain]) => `${first}.${last}@${domain}`);
exports.arbEmail = arbEmail;
/**
 * Generate a random company name
 */
const arbCompanyName = () => fc.tuple(fc.constantFrom('Acme', 'Global', 'Tech', 'Digital', 'Cloud', 'Data', 'Smart', 'Innovative'), fc.constantFrom('Corp', 'Inc', 'Solutions', 'Systems', 'Technologies', 'Enterprises', 'Group')).map(([prefix, suffix]) => `${prefix} ${suffix}`);
exports.arbCompanyName = arbCompanyName;
/**
 * Generate a random website URL
 */
const arbWebsite = () => fc.constantFrom(...DOMAINS).map(domain => `https://www.${domain}`);
exports.arbWebsite = arbWebsite;
/**
 * Generate a random person name
 */
const arbPersonName = () => fc.tuple(fc.constantFrom('John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Robert', 'Lisa'), fc.constantFrom('Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis')).map(([first, last]) => `${first} ${last}`);
exports.arbPersonName = arbPersonName;
/**
 * Generate a SalesforceUser
 */
const arbUser = () => fc.record({
    id: (0, exports.arbUuid)(),
    name: (0, exports.arbPersonName)(),
    email: (0, exports.arbEmail)(),
    role: fc.constantFrom(...ROLES),
    region: fc.constantFrom(...REGIONS)
});
exports.arbUser = arbUser;
/**
 * Generate a SalesforceAccount
 * @param sourceCompany - The source company for the account
 * @param ownerIds - Optional array of valid owner IDs to choose from
 */
const arbAccount = (sourceCompany = 'CompanyA', ownerIds) => fc.record({
    id: (0, exports.arbUuid)(),
    name: (0, exports.arbCompanyName)(),
    website: fc.option((0, exports.arbWebsite)(), { nil: undefined }),
    domain: fc.option(fc.constantFrom(...DOMAINS), { nil: undefined }),
    billing_country: fc.constantFrom(...COUNTRIES),
    industry: fc.constantFrom(...INDUSTRIES),
    annual_revenue: fc.option(fc.integer({ min: 10000, max: 10000000 }), { nil: undefined }),
    segment: fc.option(fc.constantFrom(...SEGMENTS), { nil: undefined }),
    created_date: (0, exports.arbIsoDate)(),
    owner_id: ownerIds ? fc.constantFrom(...ownerIds) : (0, exports.arbUuid)(),
    source_company: fc.constant(sourceCompany)
});
exports.arbAccount = arbAccount;
/**
 * Generate a SalesforceContact
 * @param accountIds - Optional array of valid account IDs to choose from
 */
const arbContact = (accountIds) => fc.record({
    id: (0, exports.arbUuid)(),
    account_id: accountIds ? fc.constantFrom(...accountIds) : (0, exports.arbUuid)(),
    name: (0, exports.arbPersonName)(),
    email: (0, exports.arbEmail)(),
    title: fc.constantFrom(...JOB_TITLES)
});
exports.arbContact = arbContact;
/**
 * Generate a SalesforceOpportunity
 * @param accountIds - Optional array of valid account IDs to choose from
 * @param ownerIds - Optional array of valid owner IDs to choose from
 */
const arbOpportunity = (accountIds, ownerIds) => fc.record({
    id: (0, exports.arbUuid)(),
    account_id: accountIds ? fc.constantFrom(...accountIds) : (0, exports.arbUuid)(),
    name: fc.tuple((0, exports.arbCompanyName)(), fc.constantFrom('Deal', 'Project', 'Contract'))
        .map(([company, suffix]) => `${company} - ${suffix}`),
    stage: fc.constantFrom(...STAGES),
    amount: fc.integer({ min: 5000, max: 500000 }),
    close_date: (0, exports.arbIsoDate)(),
    is_closed: fc.boolean(),
    owner_id: ownerIds ? fc.constantFrom(...ownerIds) : (0, exports.arbUuid)()
});
exports.arbOpportunity = arbOpportunity;
/**
 * Generate a complete CompanyDataset with referential integrity
 * @param sourceCompany - The source company for all accounts
 * @param options - Configuration options for dataset size
 */
const arbCompanyDataset = (sourceCompany = 'CompanyA', options = {}) => {
    const { minUsers = 1, maxUsers = 10, minAccounts = 1, maxAccounts = 20, minContactsPerAccount = 0, maxContactsPerAccount = 5, minOpportunitiesPerAccount = 0, maxOpportunitiesPerAccount = 3 } = options;
    return fc.tuple(
    // Generate users first
    fc.array((0, exports.arbUser)(), { minLength: minUsers, maxLength: maxUsers }), 
    // Generate accounts count
    fc.integer({ min: minAccounts, max: maxAccounts })).chain(([users, accountCount]) => {
        const userIds = users.map(u => u.id);
        // Generate accounts with valid owner IDs
        return fc.tuple(fc.constant(users), fc.array((0, exports.arbAccount)(sourceCompany, userIds), { minLength: accountCount, maxLength: accountCount })).chain(([users, accounts]) => {
            const accountIds = accounts.map(a => a.id);
            // Generate contacts for each account
            const contactsArb = fc.array(fc.integer({ min: minContactsPerAccount, max: maxContactsPerAccount })).chain(contactCounts => fc.tuple(...accounts.map((_, idx) => fc.array((0, exports.arbContact)([accountIds[idx]]), {
                minLength: contactCounts[idx] || 0,
                maxLength: contactCounts[idx] || 0
            }))).map(contactArrays => contactArrays.flat()));
            // Generate opportunities for each account
            const opportunitiesArb = fc.array(fc.integer({ min: minOpportunitiesPerAccount, max: maxOpportunitiesPerAccount })).chain(oppCounts => fc.tuple(...accounts.map((_, idx) => fc.array((0, exports.arbOpportunity)([accountIds[idx]], userIds), {
                minLength: oppCounts[idx] || 0,
                maxLength: oppCounts[idx] || 0
            }))).map(oppArrays => oppArrays.flat()));
            return fc.tuple(fc.constant(users), fc.constant(accounts), contactsArb, opportunitiesArb).map(([users, accounts, contacts, opportunities]) => ({
                users,
                accounts,
                contacts,
                opportunities
            }));
        });
    });
};
exports.arbCompanyDataset = arbCompanyDataset;
/**
 * Generate a pair of accounts with similar properties (for duplicate testing)
 * @param sourceA - Source company for first account
 * @param sourceB - Source company for second account
 * @param similarity - How similar the accounts should be (0-1)
 */
const arbSimilarAccountPair = (sourceA = 'CompanyA', sourceB = 'CompanyB', similarity = 0.9) => {
    return (0, exports.arbAccount)(sourceA).chain(accountA => {
        // Generate a similar account based on similarity parameter
        const shouldMatchDomain = Math.random() < similarity;
        const shouldMatchName = Math.random() < similarity;
        const shouldMatchIndustry = Math.random() < similarity;
        return fc.record({
            id: (0, exports.arbUuid)(),
            name: shouldMatchName ? fc.constant(accountA.name) : (0, exports.arbCompanyName)(),
            website: shouldMatchDomain && accountA.website
                ? fc.constant(accountA.website)
                : fc.option((0, exports.arbWebsite)(), { nil: undefined }),
            domain: shouldMatchDomain && accountA.domain
                ? fc.constant(accountA.domain)
                : fc.option(fc.constantFrom(...DOMAINS), { nil: undefined }),
            billing_country: fc.constantFrom(...COUNTRIES),
            industry: shouldMatchIndustry ? fc.constant(accountA.industry) : fc.constantFrom(...INDUSTRIES),
            annual_revenue: fc.option(fc.integer({ min: 10000, max: 10000000 }), { nil: undefined }),
            segment: fc.option(fc.constantFrom(...SEGMENTS), { nil: undefined }),
            created_date: (0, exports.arbIsoDate)(),
            owner_id: (0, exports.arbUuid)(),
            source_company: fc.constant(sourceB)
        }).map(accountB => [accountA, accountB]);
    });
};
exports.arbSimilarAccountPair = arbSimilarAccountPair;
