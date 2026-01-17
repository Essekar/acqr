"use strict";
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
exports.dataStore = exports.DataStore = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const DATA_DIR = path.join(__dirname, '../../data');
const RUNS_DIR = path.join(DATA_DIR, 'runs');
class DataStore {
    constructor() {
        this.companyA = null;
        this.companyB = null;
        this.mainCo = null;
        this.decisions = null;
        this.latestSimulation = null;
        this.ensureDirectories();
    }
    ensureDirectories() {
        if (!fs.existsSync(DATA_DIR)) {
            fs.mkdirSync(DATA_DIR, { recursive: true });
        }
        if (!fs.existsSync(RUNS_DIR)) {
            fs.mkdirSync(RUNS_DIR, { recursive: true });
        }
    }
    // Load datasets
    loadCompanyA() {
        if (!this.companyA) {
            const filePath = path.join(DATA_DIR, 'companyA.json');
            const rawData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
            // Parse the actual format: [{ "json": { "company": "CompanyA", ... }}]
            const data = Array.isArray(rawData) ? rawData[0].json : rawData;
            // Add source_company to accounts
            this.companyA = {
                users: data.users || [],
                accounts: (data.accounts || []).map((acc) => ({
                    ...acc,
                    source_company: 'CompanyA',
                })),
                contacts: data.contacts || [],
                opportunities: data.opportunities || [],
            };
        }
        return this.companyA;
    }
    loadCompanyB() {
        if (!this.companyB) {
            const filePath = path.join(DATA_DIR, 'companyB.json');
            const rawData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
            // Parse the actual format: [{ "json": { "company": "CompanyB", ... }}]
            const data = Array.isArray(rawData) ? rawData[0].json : rawData;
            // Add source_company to accounts
            this.companyB = {
                users: data.users || [],
                accounts: (data.accounts || []).map((acc) => ({
                    ...acc,
                    source_company: 'CompanyB',
                })),
                contacts: data.contacts || [],
                opportunities: data.opportunities || [],
            };
        }
        return this.companyB;
    }
    loadMainCo() {
        if (!this.mainCo) {
            const filePath = path.join(DATA_DIR, 'mainco.json');
            this.mainCo = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        }
        return this.mainCo;
    }
    saveMainCo(data) {
        const filePath = path.join(DATA_DIR, 'mainco.json');
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
        this.mainCo = data;
    }
    loadDecisions() {
        if (!this.decisions) {
            const filePath = path.join(DATA_DIR, 'decisions.json');
            this.decisions = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        }
        return this.decisions;
    }
    saveDecisions(data) {
        const filePath = path.join(DATA_DIR, 'decisions.json');
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
        this.decisions = data;
    }
    addDecision(decision) {
        const decisions = this.loadDecisions();
        decisions.decisions.push(decision);
        this.saveDecisions(decisions);
    }
    // Simulation results
    saveSimulationResult(result) {
        const runDir = path.join(RUNS_DIR, result.run_id);
        if (!fs.existsSync(runDir)) {
            fs.mkdirSync(runDir, { recursive: true });
        }
        const filePath = path.join(runDir, 'results.json');
        fs.writeFileSync(filePath, JSON.stringify(result, null, 2));
        this.latestSimulation = result;
    }
    loadLatestSimulation() {
        if (this.latestSimulation) {
            return this.latestSimulation;
        }
        // Find the most recent run
        const runs = fs.readdirSync(RUNS_DIR);
        if (runs.length === 0) {
            return null;
        }
        // Sort by timestamp (run_id format: sim_<timestamp>)
        runs.sort().reverse();
        const latestRun = runs[0];
        const filePath = path.join(RUNS_DIR, latestRun, 'results.json');
        if (fs.existsSync(filePath)) {
            this.latestSimulation = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
            return this.latestSimulation;
        }
        return null;
    }
    // Helper methods
    getAllAccounts() {
        const companyA = this.loadCompanyA();
        const companyB = this.loadCompanyB();
        const mainCo = this.loadMainCo();
        return [...companyA.accounts, ...companyB.accounts, ...mainCo.accounts];
    }
    getAccountsByCompany(company) {
        if (company === 'CompanyA') {
            return this.loadCompanyA().accounts;
        }
        else if (company === 'CompanyB') {
            return this.loadCompanyB().accounts;
        }
        else {
            return this.loadMainCo().accounts;
        }
    }
    getAccountById(accountId) {
        const allAccounts = this.getAllAccounts();
        return allAccounts.find((acc) => acc.id === accountId);
    }
    getContactsByAccountId(accountId) {
        const companyA = this.loadCompanyA();
        const companyB = this.loadCompanyB();
        const mainCo = this.loadMainCo();
        const allContacts = [...companyA.contacts, ...companyB.contacts, ...mainCo.contacts];
        return allContacts.filter((c) => c.account_id === accountId);
    }
    getOpportunitiesByAccountId(accountId) {
        const companyA = this.loadCompanyA();
        const companyB = this.loadCompanyB();
        const mainCo = this.loadMainCo();
        const allOpps = [...companyA.opportunities, ...companyB.opportunities, ...mainCo.opportunities];
        return allOpps.filter((o) => o.account_id === accountId);
    }
    reload() {
        this.companyA = null;
        this.companyB = null;
        this.mainCo = null;
        this.decisions = null;
        this.latestSimulation = null;
    }
}
exports.DataStore = DataStore;
exports.dataStore = new DataStore();
