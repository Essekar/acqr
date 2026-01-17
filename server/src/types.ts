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
  merged_into?: string;
  merged_from?: string[];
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
  probability?: number;
  type?: string;
  lead_source?: string;
  description?: string;
  created_date?: string;
  next_step?: string;
  forecast_category?: string;
}

export interface CompanyDataset {
  users: SalesforceUser[];
  accounts: SalesforceAccount[];
  contacts: SalesforceContact[];
  opportunities: SalesforceOpportunity[];
}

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
