// Salesforce Entity Types

export interface SalesforceUser {
  id: string;
  name: string;
  email: string;
  role: string;
  region: string;
}

export interface SalesforceAccount {
  id: string;
  name: string;
  website?: string;
  domain?: string;
  billing_country: string;
  industry: string;
  annual_revenue?: number;
  segment?: string;
  created_date: string;
  owner_id: string;
  source_company: 'CompanyA' | 'CompanyB' | 'MainCo';
  merged_into?: string; // ID of account this was merged into
  merged_from?: string[]; // IDs of accounts merged into this one
}

export interface SalesforceContact {
  id: string;
  account_id: string;
  name: string;
  email: string;
  title: string;
}

export interface SalesforceOpportunity {
  id: string;
  account_id: string;
  name: string;
  stage: string;
  amount: number;
  close_date: string;
  is_closed: boolean;
  owner_id: string;
}

export interface CompanyDataset {
  users: SalesforceUser[];
  accounts: SalesforceAccount[];
  contacts: SalesforceContact[];
  opportunities: SalesforceOpportunity[];
}

// API Response Types

// Overview API Response
export interface OverviewResponse {
  companyA: {
    accounts: number;
    contacts: number;
    opportunities: number;
    users: number;
  };
  companyB: {
    accounts: number;
    contacts: number;
    opportunities: number;
    users: number;
  };
  mainCo: {
    accounts: number;
    contacts: number;
    opportunities: number;
    merged: number;
  };
  lastSimulation?: string;
}

// Duplicates List API Response
export interface DuplicateConflict {
  field: string;
  winner_value: string;
  loser_value: string;
}

export interface Duplicate {
  id: string;
  pair_id: string;
  accountA_id: string;
  accountB_id: string;
  winner_id: string;
  loser_id: string;
  bucket: 'AUTO_MERGE' | 'NEEDS_HUMAN' | 'REJECT';
  confidence: number;
  reasons: string[];
  conflicts: DuplicateConflict[];
  recommended_action: 'auto_merge' | 'needs_review' | 'reject';
  suggested_winner?: string;
  winner_explanation?: string;
  winner_data?: SalesforceAccount;
  loser_data?: SalesforceAccount;
}

export type DuplicatesListResponse = Duplicate[];

// Merge API Response
export interface MergeRequest {
  winner_id: string;
  loser_id: string;
  mode: 'auto' | 'manual';
  resolution?: Record<string, string>;
}

export interface MergeResponse {
  success: boolean;
  message?: string;
  merged_id?: string;
  timestamp?: string;
}

// Chat API Response
export interface ChatRequest {
  message: string;
}

export interface ChatResponse {
  answer: string;
  data?: unknown;
}

// Simulation Results
export interface SimulationResult {
  run_id: string;
  timestamp: string;
  duplicates: Duplicate[];
  summary: {
    total_pairs: number;
    auto_merge: number;
    needs_human: number;
    reject: number;
  };
}

export interface SimulateResponse {
  success: boolean;
  run_id: string;
  summary: {
    total_pairs: number;
    auto_merge: number;
    needs_human: number;
    reject: number;
  };
}

// Decision Persistence
export interface MergeDecision {
  pair_id: string;
  decision_type: 'merge' | 'reject';
  winner_id?: string;
  loser_id?: string;
  mode?: 'auto' | 'manual' | 'reviewed';
  timestamp: string;
  user?: string;
}

export interface DecisionsData {
  decisions: MergeDecision[];
}
