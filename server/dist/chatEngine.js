"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatEngine = exports.ChatEngine = void 0;
const dataStore_1 = require("./dataStore");
class ChatEngine {
    // Parse user intent from message
    parseIntent(message) {
        const lowerMessage = message.toLowerCase();
        // Intent A: duplicates for <account/domain>
        if (lowerMessage.includes('duplicate') || lowerMessage.includes('duplicates')) {
            const domainMatch = lowerMessage.match(/for\s+([a-z0-9.-]+\.[a-z]{2,})/i);
            const accountMatch = lowerMessage.match(/for\s+([a-z0-9\s]+)(?:\s|$)/i);
            return {
                type: 'duplicates',
                params: {
                    search: domainMatch ? domainMatch[1] : accountMatch ? accountMatch[1].trim() : '',
                },
            };
        }
        // Intent B: who owns <account> and what opportunities
        if (lowerMessage.includes('who owns') ||
            lowerMessage.includes('owner') ||
            lowerMessage.includes('opportunities')) {
            const accountMatch = lowerMessage.match(/(?:owns?|for)\s+([a-z0-9\s]+?)(?:\s+(?:and|after|what|opport)|$)/i);
            return {
                type: 'ownership',
                params: {
                    account: accountMatch ? accountMatch[1].trim() : '',
                },
            };
        }
        // Intent C: what got merged into <account>
        if (lowerMessage.includes('merged into') || lowerMessage.includes('merge')) {
            const accountMatch = lowerMessage.match(/into\s+([a-z0-9\s]+?)(?:\s+(?:and|why)|$)/i);
            return {
                type: 'merge_history',
                params: {
                    account: accountMatch ? accountMatch[1].trim() : '',
                },
            };
        }
        return { type: 'unknown', params: {} };
    }
    // Find account by name or domain
    findAccount(searchTerm) {
        const allAccounts = dataStore_1.dataStore.getAllAccounts();
        const term = searchTerm.toLowerCase();
        // Try exact name match
        let account = allAccounts.find((acc) => acc.name.toLowerCase() === term);
        if (account)
            return account;
        // Try partial name match
        account = allAccounts.find((acc) => acc.name.toLowerCase().includes(term));
        if (account)
            return account;
        // Try domain match
        account = allAccounts.find((acc) => {
            const domain = acc.domain?.toLowerCase() || acc.website?.toLowerCase() || '';
            return domain.includes(term) || term.includes(domain);
        });
        if (account)
            return account;
        // Try ID match
        account = allAccounts.find((acc) => acc.id.toLowerCase() === term);
        if (account)
            return account;
        return null;
    }
    // Handle duplicates query
    handleDuplicatesQuery(params) {
        const searchTerm = params.search;
        const account = this.findAccount(searchTerm);
        if (!account) {
            return {
                answer: `No account found matching "${searchTerm}".`,
                data: null,
            };
        }
        const simulation = dataStore_1.dataStore.loadLatestSimulation();
        if (!simulation) {
            return {
                answer: 'No simulation results available. Please run a simulation first.',
                data: null,
            };
        }
        const duplicates = simulation.duplicates.filter((dup) => dup.accountA_id === account.id || dup.accountB_id === account.id);
        if (duplicates.length === 0) {
            return {
                answer: `No duplicates found for ${account.name}.`,
                data: { account, duplicates: [] },
            };
        }
        const summary = duplicates.map((dup) => {
            const otherAccountId = dup.accountA_id === account.id ? dup.accountB_id : dup.accountA_id;
            const otherAccount = dataStore_1.dataStore.getAccountById(otherAccountId);
            return {
                account: otherAccount?.name || otherAccountId,
                bucket: dup.bucket,
                confidence: dup.confidence,
                reasons: dup.reasons,
            };
        });
        return {
            answer: `Found ${duplicates.length} potential duplicate(s) for ${account.name}:\n\n${summary.map((s, i) => `${i + 1}. ${s.account} (${s.bucket}, ${(s.confidence * 100).toFixed(0)}% confidence)\n   Reasons: ${s.reasons.join(', ')}`).join('\n')}`,
            data: { account, duplicates, summary },
        };
    }
    // Handle ownership query
    handleOwnershipQuery(params) {
        const accountName = params.account;
        const account = this.findAccount(accountName);
        if (!account) {
            return {
                answer: `No account found matching "${accountName}".`,
                data: null,
            };
        }
        // Get owner
        const companyA = dataStore_1.dataStore.loadCompanyA();
        const companyB = dataStore_1.dataStore.loadCompanyB();
        const mainCo = dataStore_1.dataStore.loadMainCo();
        const allUsers = [...companyA.users, ...companyB.users, ...mainCo.users];
        const owner = allUsers.find((user) => user.id === account.owner_id);
        // Get opportunities
        const opportunities = dataStore_1.dataStore.getOpportunitiesByAccountId(account.id);
        const openOpps = opportunities.filter((opp) => !opp.is_closed);
        const ownerName = owner ? owner.name : account.owner_id;
        const oppSummary = openOpps.map((opp) => `- ${opp.name}: ${opp.stage}, $${opp.amount.toLocaleString()}, closes ${opp.close_date}`);
        let answer = `**${account.name}** is owned by **${ownerName}**`;
        if (owner) {
            answer += ` (${owner.role}, ${owner.region})`;
        }
        if (openOpps.length > 0) {
            answer += `\n\n**Open Opportunities (${openOpps.length}):**\n${oppSummary.join('\n')}`;
        }
        else {
            answer += `\n\nNo open opportunities.`;
        }
        // Check if this account has merged accounts
        if (account.merged_from && account.merged_from.length > 0) {
            answer += `\n\n*Note: This account has ${account.merged_from.length} merged account(s).*`;
        }
        return {
            answer,
            data: {
                account,
                owner,
                opportunities,
                openOpportunities: openOpps,
            },
        };
    }
    // Handle merge history query
    handleMergeHistoryQuery(params) {
        const accountName = params.account;
        const account = this.findAccount(accountName);
        if (!account) {
            return {
                answer: `No account found matching "${accountName}".`,
                data: null,
            };
        }
        if (!account.merged_from || account.merged_from.length === 0) {
            return {
                answer: `No accounts have been merged into ${account.name}.`,
                data: { account, mergedAccounts: [] },
            };
        }
        // Get merged account details
        const mergedAccounts = account.merged_from
            .map((id) => dataStore_1.dataStore.getAccountById(id))
            .filter((acc) => acc !== undefined);
        // Get simulation to find reasons
        const simulation = dataStore_1.dataStore.loadLatestSimulation();
        const mergeReasons = mergedAccounts.map((mergedAcc) => {
            if (!mergedAcc)
                return null;
            const duplicate = simulation?.duplicates.find((dup) => (dup.accountA_id === account.id && dup.accountB_id === mergedAcc.id) ||
                (dup.accountB_id === account.id && dup.accountA_id === mergedAcc.id));
            return {
                account: mergedAcc,
                reasons: duplicate?.reasons || ['Manually merged'],
                confidence: duplicate?.confidence,
            };
        }).filter(item => item !== null);
        const summary = mergeReasons.map((item, i) => `${i + 1}. **${item.account.name}** (${item.account.source_company})\n   Reasons: ${item.reasons.join(', ')}${item.confidence ? `\n   Confidence: ${(item.confidence * 100).toFixed(0)}%` : ''}`);
        return {
            answer: `**${account.name}** has ${mergedAccounts.length} account(s) merged into it:\n\n${summary.join('\n\n')}`,
            data: {
                account,
                mergedAccounts,
                mergeReasons,
            },
        };
    }
    // Main query handler
    query(message) {
        const { type, params } = this.parseIntent(message);
        switch (type) {
            case 'duplicates':
                return this.handleDuplicatesQuery(params);
            case 'ownership':
                return this.handleOwnershipQuery(params);
            case 'merge_history':
                return this.handleMergeHistoryQuery(params);
            default:
                return {
                    answer: 'I can help you with:\n\n' +
                        '1. Finding duplicates: "duplicates for <account/domain>"\n' +
                        '2. Ownership and opportunities: "who owns <account> and what opportunities are open?"\n' +
                        '3. Merge history: "what got merged into <account> and why?"',
                    data: null,
                };
        }
    }
}
exports.ChatEngine = ChatEngine;
exports.chatEngine = new ChatEngine();
