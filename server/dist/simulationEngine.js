"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.simulationEngine = exports.SimulationEngine = void 0;
const uuid_1 = require("uuid");
const dataStore_1 = require("./dataStore");
class SimulationEngine {
    // Calculate string similarity (simple Levenshtein-based)
    stringSimilarity(str1, str2) {
        const s1 = str1.toLowerCase();
        const s2 = str2.toLowerCase();
        if (s1 === s2)
            return 1.0;
        const longer = s1.length > s2.length ? s1 : s2;
        const shorter = s1.length > s2.length ? s2 : s1;
        if (longer.length === 0)
            return 1.0;
        const editDistance = this.levenshteinDistance(longer, shorter);
        return (longer.length - editDistance) / longer.length;
    }
    levenshteinDistance(str1, str2) {
        const matrix = [];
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
                }
                else {
                    matrix[i][j] = Math.min(matrix[i - 1][j - 1] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j] + 1);
                }
            }
        }
        return matrix[str2.length][str1.length];
    }
    // Extract domain from website or domain field
    extractDomain(account) {
        if (account.domain) {
            return account.domain.toLowerCase();
        }
        if (account.website) {
            const cleaned = account.website.toLowerCase()
                .replace(/^https?:\/\//, '')
                .replace(/^www\./, '')
                .replace(/\/$/, '');
            return cleaned;
        }
        return null;
    }
    // Detect conflicts between two accounts
    detectConflicts(accountA, accountB) {
        const conflicts = [];
        if (accountA.owner_id !== accountB.owner_id) {
            conflicts.push({
                field: 'owner',
                winner_value: accountA.owner_id,
                loser_value: accountB.owner_id,
            });
        }
        if (accountA.billing_country !== accountB.billing_country) {
            conflicts.push({
                field: 'billing_country',
                winner_value: accountA.billing_country,
                loser_value: accountB.billing_country,
            });
        }
        if (accountA.industry !== accountB.industry) {
            conflicts.push({
                field: 'industry',
                winner_value: accountA.industry,
                loser_value: accountB.industry,
            });
        }
        if (accountA.segment && accountB.segment && accountA.segment !== accountB.segment) {
            conflicts.push({
                field: 'segment',
                winner_value: accountA.segment,
                loser_value: accountB.segment,
            });
        }
        return conflicts;
    }
    // Determine winner based on multiple signals
    determineWinner(accountA, accountB) {
        const revenueA = accountA.annual_revenue || 0;
        const revenueB = accountB.annual_revenue || 0;
        // Get opportunities count
        const oppsA = dataStore_1.dataStore.getOpportunitiesByAccountId(accountA.id).length;
        const oppsB = dataStore_1.dataStore.getOpportunitiesByAccountId(accountB.id).length;
        // Prefer higher revenue
        if (revenueA > revenueB * 1.1) {
            return {
                winnerId: accountA.id,
                loserId: accountB.id,
                explanation: `Higher ARR ($${revenueA.toLocaleString()} vs $${revenueB.toLocaleString()})`,
            };
        }
        if (revenueB > revenueA * 1.1) {
            return {
                winnerId: accountB.id,
                loserId: accountA.id,
                explanation: `Higher ARR ($${revenueB.toLocaleString()} vs $${revenueA.toLocaleString()})`,
            };
        }
        // Prefer more opportunities
        if (oppsA > oppsB) {
            return {
                winnerId: accountA.id,
                loserId: accountB.id,
                explanation: `More opportunities (${oppsA} vs ${oppsB})`,
            };
        }
        if (oppsB > oppsA) {
            return {
                winnerId: accountB.id,
                loserId: accountA.id,
                explanation: `More opportunities (${oppsB} vs ${oppsA})`,
            };
        }
        // Prefer newer record (later created_date)
        const dateA = new Date(accountA.created_date);
        const dateB = new Date(accountB.created_date);
        if (dateA > dateB) {
            return {
                winnerId: accountA.id,
                loserId: accountB.id,
                explanation: 'More recent activity',
            };
        }
        return {
            winnerId: accountB.id,
            loserId: accountA.id,
            explanation: 'More recent activity',
        };
    }
    // Classify duplicate pair into bucket
    classifyPair(accountA, accountB) {
        const domainA = this.extractDomain(accountA);
        const domainB = this.extractDomain(accountB);
        const nameSimilarity = this.stringSimilarity(accountA.name, accountB.name);
        const reasons = [];
        let confidence = 0;
        let bucket = 'REJECT';
        let recommended_action = 'reject';
        // Check domain match
        const domainMatch = domainA && domainB && domainA === domainB;
        if (domainMatch) {
            reasons.push(`Exact domain match: ${domainA}`);
            confidence += 0.5;
        }
        // Check name similarity
        if (nameSimilarity >= 0.88) {
            reasons.push(`High name similarity: ${(nameSimilarity * 100).toFixed(0)}%`);
            confidence += nameSimilarity * 0.4;
        }
        else if (nameSimilarity >= 0.70) {
            reasons.push(`Moderate name similarity: ${(nameSimilarity * 100).toFixed(0)}%`);
            confidence += nameSimilarity * 0.2;
        }
        // Detect conflicts
        const conflicts = this.detectConflicts(accountA, accountB);
        // Classification logic
        if (domainMatch && nameSimilarity >= 0.85) {
            if (conflicts.length === 0 ||
                (conflicts.length === 1 && conflicts[0].field === 'owner')) {
                // AUTO_MERGE: exact domain, high name similarity, no major conflicts
                bucket = 'AUTO_MERGE';
                recommended_action = 'auto_merge';
                confidence = Math.min(0.95, confidence);
                reasons.push('Minimal conflicts detected');
            }
            else {
                // NEEDS_HUMAN: exact domain but has conflicts
                bucket = 'NEEDS_HUMAN';
                recommended_action = 'needs_review';
                confidence = Math.min(0.85, confidence);
                reasons.push(`${conflicts.length} conflict(s) require review`);
            }
        }
        else if (domainMatch) {
            // Domain match but lower name similarity
            bucket = 'NEEDS_HUMAN';
            recommended_action = 'needs_review';
            confidence = Math.min(0.75, confidence);
            reasons.push('Domain match with name variations');
        }
        else if (nameSimilarity >= 0.88 && (domainA || domainB)) {
            // High name similarity with some domain info
            bucket = 'NEEDS_HUMAN';
            recommended_action = 'needs_review';
            confidence = Math.min(0.70, confidence);
            reasons.push('High name similarity, different domains');
        }
        else {
            // Low confidence or insufficient evidence
            bucket = 'REJECT';
            recommended_action = 'reject';
            confidence = Math.min(0.55, confidence);
            if (reasons.length === 0) {
                reasons.push('Insufficient matching signals');
            }
        }
        // Don't return if confidence is too low for reject
        if (bucket === 'REJECT' && confidence < 0.30) {
            return null;
        }
        // Determine winner
        const { winnerId, loserId, explanation } = this.determineWinner(accountA, accountB);
        const pairId = `${accountA.id}_${accountB.id}`;
        return {
            id: (0, uuid_1.v4)(),
            pair_id: pairId,
            accountA_id: accountA.id,
            accountB_id: accountB.id,
            winner_id: winnerId,
            loser_id: loserId,
            bucket,
            confidence: Math.round(confidence * 100) / 100,
            reasons,
            conflicts,
            recommended_action,
            suggested_winner: winnerId,
            winner_explanation: explanation,
            winner_data: winnerId === accountA.id ? accountA : accountB,
            loser_data: loserId === accountA.id ? accountA : accountB,
        };
    }
    // Run simulation
    runSimulation() {
        const companyA = dataStore_1.dataStore.loadCompanyA();
        const companyB = dataStore_1.dataStore.loadCompanyB();
        const decisions = dataStore_1.dataStore.loadDecisions();
        // Track rejected pairs to avoid re-surfacing
        const rejectedPairs = new Set(decisions.decisions
            .filter((d) => d.decision_type === 'reject')
            .map((d) => d.pair_id));
        const duplicates = [];
        // Compare all accounts from CompanyA with CompanyB
        for (const accountA of companyA.accounts) {
            // Skip if already merged
            if (accountA.merged_into)
                continue;
            for (const accountB of companyB.accounts) {
                // Skip if already merged
                if (accountB.merged_into)
                    continue;
                const pairId = `${accountA.id}_${accountB.id}`;
                const reversePairId = `${accountB.id}_${accountA.id}`;
                // Skip if previously rejected
                if (rejectedPairs.has(pairId) || rejectedPairs.has(reversePairId)) {
                    continue;
                }
                const duplicate = this.classifyPair(accountA, accountB);
                if (duplicate) {
                    duplicates.push(duplicate);
                }
            }
        }
        // Sort by confidence (descending)
        duplicates.sort((a, b) => b.confidence - a.confidence);
        const summary = {
            total_pairs: duplicates.length,
            auto_merge: duplicates.filter((d) => d.bucket === 'AUTO_MERGE').length,
            needs_human: duplicates.filter((d) => d.bucket === 'NEEDS_HUMAN').length,
            reject: duplicates.filter((d) => d.bucket === 'REJECT').length,
        };
        const result = {
            run_id: `sim_${Date.now()}`,
            timestamp: new Date().toISOString(),
            duplicates,
            summary,
        };
        dataStore_1.dataStore.saveSimulationResult(result);
        return result;
    }
}
exports.SimulationEngine = SimulationEngine;
exports.simulationEngine = new SimulationEngine();
