"use strict";
/**
 * Test file to verify property-based testing infrastructure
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
const fc = __importStar(require("fast-check"));
const generators_1 = require("./generators");
describe('Test Data Generators', () => {
    describe('arbUuid', () => {
        it('should generate valid UUID-like strings', () => {
            fc.assert(fc.property((0, generators_1.arbUuid)(), (uuid) => {
                // UUID format: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
                const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
                expect(uuid).toMatch(uuidRegex);
            }), { numRuns: 100 });
        });
    });
    describe('arbUser', () => {
        it('should generate valid SalesforceUser objects', () => {
            fc.assert(fc.property((0, generators_1.arbUser)(), (user) => {
                expect(user).toHaveProperty('id');
                expect(user).toHaveProperty('name');
                expect(user).toHaveProperty('email');
                expect(user).toHaveProperty('role');
                expect(user).toHaveProperty('region');
                expect(typeof user.id).toBe('string');
                expect(typeof user.name).toBe('string');
                expect(typeof user.email).toBe('string');
                expect(user.email).toContain('@');
            }), { numRuns: 100 });
        });
    });
    describe('arbAccount', () => {
        it('should generate valid SalesforceAccount objects', () => {
            fc.assert(fc.property((0, generators_1.arbAccount)('CompanyA'), (account) => {
                expect(account).toHaveProperty('id');
                expect(account).toHaveProperty('name');
                expect(account).toHaveProperty('billing_country');
                expect(account).toHaveProperty('industry');
                expect(account).toHaveProperty('created_date');
                expect(account).toHaveProperty('owner_id');
                expect(account.source_company).toBe('CompanyA');
            }), { numRuns: 100 });
        });
        it('should use provided owner IDs when specified', () => {
            const ownerIds = ['owner-1', 'owner-2', 'owner-3'];
            fc.assert(fc.property((0, generators_1.arbAccount)('CompanyA', ownerIds), (account) => {
                expect(ownerIds).toContain(account.owner_id);
            }), { numRuns: 100 });
        });
    });
    describe('arbContact', () => {
        it('should generate valid SalesforceContact objects', () => {
            fc.assert(fc.property((0, generators_1.arbContact)(), (contact) => {
                expect(contact).toHaveProperty('id');
                expect(contact).toHaveProperty('account_id');
                expect(contact).toHaveProperty('name');
                expect(contact).toHaveProperty('email');
                expect(contact).toHaveProperty('title');
                expect(contact.email).toContain('@');
            }), { numRuns: 100 });
        });
    });
    describe('arbOpportunity', () => {
        it('should generate valid SalesforceOpportunity objects', () => {
            fc.assert(fc.property((0, generators_1.arbOpportunity)(), (opportunity) => {
                expect(opportunity).toHaveProperty('id');
                expect(opportunity).toHaveProperty('account_id');
                expect(opportunity).toHaveProperty('name');
                expect(opportunity).toHaveProperty('stage');
                expect(opportunity).toHaveProperty('amount');
                expect(opportunity).toHaveProperty('close_date');
                expect(opportunity).toHaveProperty('is_closed');
                expect(opportunity).toHaveProperty('owner_id');
                expect(typeof opportunity.amount).toBe('number');
                expect(opportunity.amount).toBeGreaterThan(0);
            }), { numRuns: 100 });
        });
    });
    describe('arbCompanyDataset', () => {
        it('should generate valid CompanyDataset with referential integrity', () => {
            fc.assert(fc.property((0, generators_1.arbCompanyDataset)('CompanyA', {
                minUsers: 2,
                maxUsers: 5,
                minAccounts: 2,
                maxAccounts: 5
            }), (dataset) => {
                expect(dataset).toHaveProperty('users');
                expect(dataset).toHaveProperty('accounts');
                expect(dataset).toHaveProperty('contacts');
                expect(dataset).toHaveProperty('opportunities');
                // Check array types
                expect(Array.isArray(dataset.users)).toBe(true);
                expect(Array.isArray(dataset.accounts)).toBe(true);
                expect(Array.isArray(dataset.contacts)).toBe(true);
                expect(Array.isArray(dataset.opportunities)).toBe(true);
                // Check minimum sizes
                expect(dataset.users.length).toBeGreaterThanOrEqual(2);
                expect(dataset.accounts.length).toBeGreaterThanOrEqual(2);
                // Check referential integrity: all account owner_ids should exist in users
                const userIds = new Set(dataset.users.map(u => u.id));
                for (const account of dataset.accounts) {
                    expect(userIds.has(account.owner_id)).toBe(true);
                }
                // Check referential integrity: all contact account_ids should exist in accounts
                const accountIds = new Set(dataset.accounts.map(a => a.id));
                for (const contact of dataset.contacts) {
                    expect(accountIds.has(contact.account_id)).toBe(true);
                }
                // Check referential integrity: all opportunity account_ids should exist in accounts
                for (const opportunity of dataset.opportunities) {
                    expect(accountIds.has(opportunity.account_id)).toBe(true);
                }
                // Check referential integrity: all opportunity owner_ids should exist in users
                for (const opportunity of dataset.opportunities) {
                    expect(userIds.has(opportunity.owner_id)).toBe(true);
                }
            }), { numRuns: 100 });
        });
        it('should respect source company parameter', () => {
            fc.assert(fc.property((0, generators_1.arbCompanyDataset)('CompanyB'), (dataset) => {
                for (const account of dataset.accounts) {
                    expect(account.source_company).toBe('CompanyB');
                }
            }), { numRuns: 100 });
        });
    });
});
