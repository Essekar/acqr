import { dataStore } from './dataStore';
import {
  SalesforceAccount,
  SalesforceContact,
  SalesforceOpportunity,
  CompanyDataset,
} from './types';

export class MergeEngine {
  // Merge loser account into winner
  mergeAccounts(winnerId: string, loserId: string): void {
    // Load all datasets
    const companyA = dataStore.loadCompanyA();
    const companyB = dataStore.loadCompanyB();
    let mainCo = dataStore.loadMainCo();

    // Find winner and loser accounts
    const allAccounts = [...companyA.accounts, ...companyB.accounts];
    const winner = allAccounts.find((acc) => acc.id === winnerId);
    const loser = allAccounts.find((acc) => acc.id === loserId);

    if (!winner || !loser) {
      throw new Error('Winner or loser account not found');
    }

    // Create merged account in MainCo
    const mergedAccount: SalesforceAccount = {
      ...winner,
      source_company: 'MainCo',
      merged_from: [loserId],
    };

    // Add merged account to MainCo if not already there
    const existingIndex = mainCo.accounts.findIndex((acc) => acc.id === winnerId);
    if (existingIndex >= 0) {
      // Update existing with deduplication
      const existing = mainCo.accounts[existingIndex];
      const currentMergedFrom = existing.merged_from || [];
      // Deduplicate: only add loserId if not already present
      if (!currentMergedFrom.includes(loserId)) {
        existing.merged_from = [...currentMergedFrom, loserId];
      }
      mainCo.accounts[existingIndex] = existing;
    } else {
      mainCo.accounts.push(mergedAccount);
    }

    // Mark loser as merged
    loser.merged_into = winnerId;

    // Update loser in source dataset
    if (loser.source_company === 'CompanyA') {
      const loserIndex = companyA.accounts.findIndex((acc) => acc.id === loserId);
      if (loserIndex >= 0) {
        companyA.accounts[loserIndex] = loser;
      }
    } else if (loser.source_company === 'CompanyB') {
      const loserIndex = companyB.accounts.findIndex((acc) => acc.id === loserId);
      if (loserIndex >= 0) {
        companyB.accounts[loserIndex] = loser;
      }
    }

    // Reattach loser's contacts to winner in MainCo
    const loserContacts = dataStore.getContactsByAccountId(loserId);
    for (const contact of loserContacts) {
      const reattachedContact: SalesforceContact = {
        ...contact,
        account_id: winnerId,
      };
      mainCo.contacts.push(reattachedContact);
    }

    // Reattach loser's opportunities to winner in MainCo
    const loserOpps = dataStore.getOpportunitiesByAccountId(loserId);
    for (const opp of loserOpps) {
      const reattachedOpp: SalesforceOpportunity = {
        ...opp,
        account_id: winnerId,
      };
      mainCo.opportunities.push(reattachedOpp);
    }

    // Merge users from both companies to MainCo if not already there
    const allUsers = [...companyA.users, ...companyB.users];
    for (const user of allUsers) {
      if (!mainCo.users.find((u) => u.id === user.id)) {
        mainCo.users.push(user);
      }
    }

    // Save updated datasets
    dataStore.saveMainCo(mainCo);
    // Note: We're updating the in-memory data but not writing back to companyA/B JSON
    // In a real system, we might keep these as audit logs
  }

  // Get merge preview data with opportunity analysis
  getMergePreview(winnerId: string, loserId: string): {
    winner: SalesforceAccount | undefined;
    loser: SalesforceAccount | undefined;
    winnerContacts: SalesforceContact[];
    loserContacts: SalesforceContact[];
    winnerOpps: SalesforceOpportunity[];
    loserOpps: SalesforceOpportunity[];
    opportunityAnalysis: {
      same: Array<{
        winnerOpp: SalesforceOpportunity;
        loserOpp: SalesforceOpportunity;
        similarity: number;
        reason: string;
      }>;
      different: {
        winnerOnly: SalesforceOpportunity[];
        loserOnly: SalesforceOpportunity[];
      };
      missingInfo: Array<{
        opportunity: SalesforceOpportunity;
        missingFields: string[];
      }>;
      summary: {
        winnerTotal: number;
        loserTotal: number;
        combinedTotal: number;
        winnerCount: number;
        loserCount: number;
        sameCount: number;
        differentCount: number;
        missingInfoCount: number;
      };
    };
  } {
    const winner = dataStore.getAccountById(winnerId);
    const loser = dataStore.getAccountById(loserId);
    const winnerContacts = dataStore.getContactsByAccountId(winnerId);
    const loserContacts = dataStore.getContactsByAccountId(loserId);
    const winnerOpps = dataStore.getOpportunitiesByAccountId(winnerId);
    const loserOpps = dataStore.getOpportunitiesByAccountId(loserId);

    // Analyze opportunities
    const opportunityAnalysis = this.analyzeOpportunities(winnerOpps, loserOpps);

    return {
      winner,
      loser,
      winnerContacts,
      loserContacts,
      winnerOpps,
      loserOpps,
      opportunityAnalysis,
    };
  }

  // Analyze opportunities for similarities and differences
  private analyzeOpportunities(
    winnerOpps: SalesforceOpportunity[],
    loserOpps: SalesforceOpportunity[]
  ) {
    const same: Array<{
      winnerOpp: SalesforceOpportunity;
      loserOpp: SalesforceOpportunity;
      similarity: number;
      reason: string;
    }> = [];
    
    const different = {
      winnerOnly: [...winnerOpps],
      loserOnly: [...loserOpps]
    };
    
    const missingInfo: Array<{
      opportunity: SalesforceOpportunity;
      missingFields: string[];
    }> = [];

    // Find similar opportunities
    for (let i = 0; i < winnerOpps.length; i++) {
      const winnerOpp = winnerOpps[i];
      let bestMatch: { opp: SalesforceOpportunity; similarity: number; reason: string } | null = null;

      for (let j = 0; j < loserOpps.length; j++) {
        const loserOpp = loserOpps[j];
        const similarity = this.calculateOpportunitySimilarity(winnerOpp, loserOpp);
        
        if (similarity.score > 0.7 && (!bestMatch || similarity.score > bestMatch.similarity)) {
          bestMatch = {
            opp: loserOpp,
            similarity: similarity.score,
            reason: similarity.reason
          };
        }
      }

      if (bestMatch) {
        same.push({
          winnerOpp,
          loserOpp: bestMatch.opp,
          similarity: bestMatch.similarity,
          reason: bestMatch.reason
        });
        
        // Remove from different arrays
        different.winnerOnly = different.winnerOnly.filter(opp => opp.id !== winnerOpp.id);
        different.loserOnly = different.loserOnly.filter(opp => opp.id !== bestMatch!.opp.id);
      }
    }

    // Check for missing information in all opportunities
    [...winnerOpps, ...loserOpps].forEach(opp => {
      const missing = this.findMissingFields(opp);
      if (missing.length > 0) {
        missingInfo.push({
          opportunity: opp,
          missingFields: missing
        });
      }
    });

    // Calculate totals
    const winnerTotal = winnerOpps.reduce((sum, opp) => sum + (opp.amount || 0), 0);
    const loserTotal = loserOpps.reduce((sum, opp) => sum + (opp.amount || 0), 0);
    const combinedTotal = winnerTotal + loserTotal;

    return {
      same,
      different,
      missingInfo,
      summary: {
        winnerTotal,
        loserTotal,
        combinedTotal,
        winnerCount: winnerOpps.length,
        loserCount: loserOpps.length,
        sameCount: same.length,
        differentCount: different.winnerOnly.length + different.loserOnly.length,
        missingInfoCount: missingInfo.length
      }
    };
  }

  // Calculate similarity between two opportunities
  private calculateOpportunitySimilarity(
    opp1: SalesforceOpportunity,
    opp2: SalesforceOpportunity
  ): { score: number; reason: string } {
    let score = 0;
    const reasons: string[] = [];

    // Name similarity (most important)
    const nameSimilarity = this.stringSimilarity(opp1.name, opp2.name);
    if (nameSimilarity > 0.8) {
      score += 0.5;
      reasons.push(`Similar names (${(nameSimilarity * 100).toFixed(0)}%)`);
    }

    // Amount similarity
    if (opp1.amount && opp2.amount) {
      const amountDiff = Math.abs(opp1.amount - opp2.amount) / Math.max(opp1.amount, opp2.amount);
      if (amountDiff < 0.2) { // Within 20%
        score += 0.3;
        reasons.push(`Similar amounts ($${opp1.amount.toLocaleString()} vs $${opp2.amount.toLocaleString()})`);
      }
    }

    // Stage similarity
    if (opp1.stage === opp2.stage) {
      score += 0.1;
      reasons.push(`Same stage (${opp1.stage})`);
    }

    // Close date proximity (within 30 days)
    if (opp1.close_date && opp2.close_date) {
      const date1 = new Date(opp1.close_date);
      const date2 = new Date(opp2.close_date);
      const daysDiff = Math.abs(date1.getTime() - date2.getTime()) / (1000 * 60 * 60 * 24);
      if (daysDiff <= 30) {
        score += 0.1;
        reasons.push(`Close dates within 30 days`);
      }
    }

    return {
      score,
      reason: reasons.join(', ') || 'No significant similarities'
    };
  }

  // Simple string similarity using Levenshtein distance
  private stringSimilarity(str1: string, str2: string): number {
    const s1 = str1.toLowerCase();
    const s2 = str2.toLowerCase();

    if (s1 === s2) return 1.0;

    const longer = s1.length > s2.length ? s1 : s2;
    const shorter = s1.length > s2.length ? s2 : s1;

    if (longer.length === 0) return 1.0;

    const editDistance = this.levenshteinDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
  }

  private levenshteinDistance(str1: string, str2: string): number {
    const matrix: number[][] = [];

    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }

    return matrix[str2.length][str1.length];
  }

  // Find missing fields in an opportunity
  private findMissingFields(opp: SalesforceOpportunity): string[] {
    const missing: string[] = [];
    
    if (!opp.amount || opp.amount === 0) missing.push('amount');
    if (!opp.close_date) missing.push('close_date');
    if (!opp.stage) missing.push('stage');
    if (!opp.owner_id) missing.push('owner_id');
    if (opp.probability === undefined || opp.probability === null) missing.push('probability');
    if (!opp.type) missing.push('type');
    if (!opp.description) missing.push('description');
    if (!opp.next_step) missing.push('next_step');
    
    return missing;
  }
}

export const mergeEngine = new MergeEngine();
