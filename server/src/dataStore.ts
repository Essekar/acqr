import * as fs from 'fs';
import * as path from 'path';
import {
  CompanyDataset,
  SimulationResult,
  DecisionsData,
  MergeDecision,
  SalesforceAccount,
  SalesforceContact,
  SalesforceOpportunity,
} from './types';

const DATA_DIR = path.join(__dirname, '../../data');
const RUNS_DIR = path.join(DATA_DIR, 'runs');

export class DataStore {
  private companyA: CompanyDataset | null = null;
  private companyB: CompanyDataset | null = null;
  private mainCo: CompanyDataset | null = null;
  private decisions: DecisionsData | null = null;
  private latestSimulation: SimulationResult | null = null;

  constructor() {
    this.ensureDirectories();
  }

  private ensureDirectories() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(RUNS_DIR)) {
      fs.mkdirSync(RUNS_DIR, { recursive: true });
    }
  }

  // Load datasets
  loadCompanyA(): CompanyDataset {
    if (!this.companyA) {
      const filePath = path.join(DATA_DIR, 'companyA.json');
      const rawData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

      // Parse the actual format: [{ "json": { "company": "CompanyA", ... }}]
      const data = Array.isArray(rawData) ? rawData[0].json : rawData;

      // Add source_company to accounts
      this.companyA = {
        users: data.users || [],
        accounts: (data.accounts || []).map((acc: SalesforceAccount) => ({
          ...acc,
          source_company: 'CompanyA' as const,
        })),
        contacts: data.contacts || [],
        opportunities: data.opportunities || [],
      };
    }
    return this.companyA!;
  }

  loadCompanyB(): CompanyDataset {
    if (!this.companyB) {
      const filePath = path.join(DATA_DIR, 'companyB.json');
      const rawData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

      // Parse the actual format: [{ "json": { "company": "CompanyB", ... }}]
      const data = Array.isArray(rawData) ? rawData[0].json : rawData;

      // Add source_company to accounts
      this.companyB = {
        users: data.users || [],
        accounts: (data.accounts || []).map((acc: SalesforceAccount) => ({
          ...acc,
          source_company: 'CompanyB' as const,
        })),
        contacts: data.contacts || [],
        opportunities: data.opportunities || [],
      };
    }
    return this.companyB!;
  }

  loadMainCo(): CompanyDataset {
    if (!this.mainCo) {
      const filePath = path.join(DATA_DIR, 'mainco.json');
      this.mainCo = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    }
    return this.mainCo!;
  }

  saveMainCo(data: CompanyDataset): void {
    const filePath = path.join(DATA_DIR, 'mainco.json');
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    this.mainCo = data;
  }

  loadDecisions(): DecisionsData {
    if (!this.decisions) {
      const filePath = path.join(DATA_DIR, 'decisions.json');
      this.decisions = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    }
    return this.decisions!;
  }

  saveDecisions(data: DecisionsData): void {
    const filePath = path.join(DATA_DIR, 'decisions.json');
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    this.decisions = data;
  }

  addDecision(decision: MergeDecision): void {
    const decisions = this.loadDecisions();
    decisions.decisions.push(decision);
    this.saveDecisions(decisions);
  }

  // Simulation results
  saveSimulationResult(result: SimulationResult): void {
    const runDir = path.join(RUNS_DIR, result.run_id);
    if (!fs.existsSync(runDir)) {
      fs.mkdirSync(runDir, { recursive: true });
    }
    const filePath = path.join(runDir, 'results.json');
    fs.writeFileSync(filePath, JSON.stringify(result, null, 2));
    this.latestSimulation = result;
  }

  loadLatestSimulation(): SimulationResult | null {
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
  getAllAccounts(): SalesforceAccount[] {
    const companyA = this.loadCompanyA();
    const companyB = this.loadCompanyB();
    const mainCo = this.loadMainCo();
    return [...companyA.accounts, ...companyB.accounts, ...mainCo.accounts];
  }

  getAccountsByCompany(company: 'CompanyA' | 'CompanyB' | 'MainCo'): SalesforceAccount[] {
    if (company === 'CompanyA') {
      return this.loadCompanyA().accounts;
    } else if (company === 'CompanyB') {
      return this.loadCompanyB().accounts;
    } else {
      return this.loadMainCo().accounts;
    }
  }

  getAccountById(accountId: string): SalesforceAccount | undefined {
    const allAccounts = this.getAllAccounts();
    return allAccounts.find((acc) => acc.id === accountId);
  }

  getContactsByAccountId(accountId: string): SalesforceContact[] {
    const companyA = this.loadCompanyA();
    const companyB = this.loadCompanyB();
    const mainCo = this.loadMainCo();
    const allContacts = [...companyA.contacts, ...companyB.contacts, ...mainCo.contacts];
    return allContacts.filter((c) => c.account_id === accountId);
  }

  getOpportunitiesByAccountId(accountId: string): SalesforceOpportunity[] {
    const companyA = this.loadCompanyA();
    const companyB = this.loadCompanyB();
    const mainCo = this.loadMainCo();
    const allOpps = [...companyA.opportunities, ...companyB.opportunities, ...mainCo.opportunities];
    return allOpps.filter((o) => o.account_id === accountId);
  }

  reload(): void {
    this.companyA = null;
    this.companyB = null;
    this.mainCo = null;
    this.decisions = null;
    this.latestSimulation = null;
  }
}

export const dataStore = new DataStore();
