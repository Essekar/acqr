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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const multer_1 = __importDefault(require("multer"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const dataStore_1 = require("./dataStore");
const simulationEngine_1 = require("./simulationEngine");
const mergeEngine_1 = require("./mergeEngine");
const chatEngine_1 = require("./chatEngine");
const app = (0, express_1.default)();
const PORT = process.env.PORT || 8000;
// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}
// Configure multer for file uploads
const upload = (0, multer_1.default)({ dest: uploadsDir });
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Health check
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
// Upload dataset files
app.post('/api/upload', upload.single('file'), (req, res) => {
    try {
        const company = req.query.company;
        if (!company || (company !== 'CompanyA' && company !== 'CompanyB')) {
            return res.status(400).json({
                success: false,
                message: 'Query parameter "company" must be CompanyA or CompanyB',
            });
        }
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded',
            });
        }
        // Read uploaded file
        const fileContent = fs.readFileSync(req.file.path, 'utf-8');
        let jsonData;
        try {
            jsonData = JSON.parse(fileContent);
        }
        catch (e) {
            // Clean up temp file
            fs.unlinkSync(req.file.path);
            return res.status(400).json({
                success: false,
                message: 'Invalid JSON file',
            });
        }
        // Validate schema (basic check)
        const data = Array.isArray(jsonData) ? jsonData[0]?.json : jsonData;
        // Support both old and new schema formats
        const isOldFormat = data && data.users && data.accounts && data.contacts && data.opportunities;
        const isNewFormat = data && data.salesReps && data.accounts && data.contacts && data.opportunities;
        if (!isOldFormat && !isNewFormat) {
            fs.unlinkSync(req.file.path);
            return res.status(400).json({
                success: false,
                message: 'Invalid dataset schema. Expected either: { users, accounts, contacts, opportunities } or { salesReps, accounts, contacts, opportunities }',
            });
        }
        // Normalize to old format for internal processing
        let normalizedData = data;
        if (isNewFormat) {
            normalizedData = {
                company: data.organization || company,
                users: data.salesReps || [],
                accounts: data.accounts || [],
                contacts: data.contacts || [],
                opportunities: data.opportunities || []
            };
        }
        // Save normalized data to data directory
        const dataDir = path.join(__dirname, '../../data');
        const fileName = company === 'CompanyA' ? 'companyA.json' : 'companyB.json';
        const targetPath = path.join(dataDir, fileName);
        // Wrap in array format for consistency with existing system
        const wrappedData = Array.isArray(jsonData) ? jsonData : [{ json: normalizedData }];
        fs.writeFileSync(targetPath, JSON.stringify(wrappedData, null, 2));
        // Clean up temp file
        fs.unlinkSync(req.file.path);
        // Reload data store
        dataStore_1.dataStore.reload();
        res.json({
            success: true,
            message: `${company} dataset uploaded successfully`,
            counts: {
                users: normalizedData.users.length,
                accounts: normalizedData.accounts.length,
                contacts: normalizedData.contacts.length,
                opportunities: normalizedData.opportunities.length,
            },
        });
    }
    catch (error) {
        // Clean up temp file if it exists
        if (req.file?.path && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : 'Upload failed',
        });
    }
});
// Get status of datasets
app.get('/api/status', (_req, res) => {
    try {
        const dataDir = path.join(__dirname, '../../data');
        const companyAPath = path.join(dataDir, 'companyA.json');
        const companyBPath = path.join(dataDir, 'companyB.json');
        const companyAExists = fs.existsSync(companyAPath);
        const companyBExists = fs.existsSync(companyBPath);
        let companyACounts = null;
        let companyBCounts = null;
        if (companyAExists) {
            try {
                const companyA = dataStore_1.dataStore.loadCompanyA();
                companyACounts = {
                    accounts: companyA.accounts.length,
                    contacts: companyA.contacts.length,
                    opportunities: companyA.opportunities.length,
                    users: companyA.users.length,
                };
            }
            catch (e) {
                // Ignore errors loading
            }
        }
        if (companyBExists) {
            try {
                const companyB = dataStore_1.dataStore.loadCompanyB();
                companyBCounts = {
                    accounts: companyB.accounts.length,
                    contacts: companyB.contacts.length,
                    opportunities: companyB.opportunities.length,
                    users: companyB.users.length,
                };
            }
            catch (e) {
                // Ignore errors loading
            }
        }
        res.json({
            companyA: {
                exists: companyAExists,
                counts: companyACounts,
            },
            companyB: {
                exists: companyBExists,
                counts: companyBCounts,
            },
        });
    }
    catch (error) {
        res.status(500).json({
            error: error instanceof Error ? error.message : 'Failed to get status',
        });
    }
});
// Load datasets
app.post('/api/load', (_req, res) => {
    try {
        dataStore_1.dataStore.reload();
        const companyA = dataStore_1.dataStore.loadCompanyA();
        const companyB = dataStore_1.dataStore.loadCompanyB();
        const mainCo = dataStore_1.dataStore.loadMainCo();
        res.json({
            success: true,
            message: 'Datasets loaded successfully',
            counts: {
                companyA: {
                    accounts: companyA.accounts.length,
                    contacts: companyA.contacts.length,
                    opportunities: companyA.opportunities.length,
                    users: companyA.users.length,
                },
                companyB: {
                    accounts: companyB.accounts.length,
                    contacts: companyB.contacts.length,
                    opportunities: companyB.opportunities.length,
                    users: companyB.users.length,
                },
                mainCo: {
                    accounts: mainCo.accounts.length,
                    contacts: mainCo.contacts.length,
                    opportunities: mainCo.opportunities.length,
                    users: mainCo.users.length,
                },
            },
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : 'Failed to load datasets',
        });
    }
});
// Run analysis (duplicate detection)
app.post('/api/analyze', (_req, res) => {
    try {
        const result = simulationEngine_1.simulationEngine.runSimulation();
        res.json({
            success: true,
            run_id: result.run_id,
            summary: result.summary,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : 'Analysis failed',
        });
    }
});
// Legacy endpoint for backward compatibility
app.post('/api/simulate', (_req, res) => {
    try {
        const result = simulationEngine_1.simulationEngine.runSimulation();
        res.json({
            success: true,
            run_id: result.run_id,
            summary: result.summary,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : 'Simulation failed',
        });
    }
});
// Get overview
app.get('/api/overview', (_req, res) => {
    try {
        const companyA = dataStore_1.dataStore.loadCompanyA();
        const companyB = dataStore_1.dataStore.loadCompanyB();
        const mainCo = dataStore_1.dataStore.loadMainCo();
        const latestSim = dataStore_1.dataStore.loadLatestSimulation();
        res.json({
            companyA: {
                accounts: companyA.accounts.length,
                contacts: companyA.contacts.length,
                opportunities: companyA.opportunities.length,
                users: companyA.users.length,
            },
            companyB: {
                accounts: companyB.accounts.length,
                contacts: companyB.contacts.length,
                opportunities: companyB.opportunities.length,
                users: companyB.users.length,
            },
            mainCo: {
                accounts: mainCo.accounts.length,
                contacts: mainCo.contacts.length,
                opportunities: mainCo.opportunities.length,
                merged: mainCo.accounts.filter((acc) => acc.merged_from && acc.merged_from.length > 0)
                    .length,
            },
            lastSimulation: latestSim?.timestamp,
        });
    }
    catch (error) {
        res.status(500).json({
            error: error instanceof Error ? error.message : 'Failed to get overview',
        });
    }
});
// Get accounts by company
app.get('/api/accounts', (req, res) => {
    try {
        const company = req.query.company;
        if (!company) {
            const allAccounts = dataStore_1.dataStore.getAllAccounts();
            return res.json(allAccounts);
        }
        const accounts = dataStore_1.dataStore.getAccountsByCompany(company);
        res.json(accounts);
    }
    catch (error) {
        res.status(500).json({
            error: error instanceof Error ? error.message : 'Failed to get accounts',
        });
    }
});
// Get contacts by company
app.get('/api/contacts', (req, res) => {
    try {
        const company = req.query.company;
        if (company === 'CompanyA') {
            const companyA = dataStore_1.dataStore.loadCompanyA();
            res.json(companyA.contacts);
        }
        else if (company === 'CompanyB') {
            const companyB = dataStore_1.dataStore.loadCompanyB();
            res.json(companyB.contacts);
        }
        else if (company === 'MainCo') {
            const mainCo = dataStore_1.dataStore.loadMainCo();
            res.json(mainCo.contacts);
        }
        else {
            // Return all contacts
            const companyA = dataStore_1.dataStore.loadCompanyA();
            const companyB = dataStore_1.dataStore.loadCompanyB();
            const mainCo = dataStore_1.dataStore.loadMainCo();
            const allContacts = [...companyA.contacts, ...companyB.contacts, ...mainCo.contacts];
            res.json(allContacts);
        }
    }
    catch (error) {
        res.status(500).json({
            error: error instanceof Error ? error.message : 'Failed to get contacts',
        });
    }
});
// Get opportunities by company
app.get('/api/opportunities', (req, res) => {
    try {
        const company = req.query.company;
        if (company === 'CompanyA') {
            const companyA = dataStore_1.dataStore.loadCompanyA();
            res.json(companyA.opportunities);
        }
        else if (company === 'CompanyB') {
            const companyB = dataStore_1.dataStore.loadCompanyB();
            res.json(companyB.opportunities);
        }
        else if (company === 'MainCo') {
            const mainCo = dataStore_1.dataStore.loadMainCo();
            res.json(mainCo.opportunities);
        }
        else {
            // Return all opportunities
            const companyA = dataStore_1.dataStore.loadCompanyA();
            const companyB = dataStore_1.dataStore.loadCompanyB();
            const mainCo = dataStore_1.dataStore.loadMainCo();
            const allOpportunities = [...companyA.opportunities, ...companyB.opportunities, ...mainCo.opportunities];
            res.json(allOpportunities);
        }
    }
    catch (error) {
        res.status(500).json({
            error: error instanceof Error ? error.message : 'Failed to get opportunities',
        });
    }
});
// Get users by company
app.get('/api/users', (req, res) => {
    try {
        const company = req.query.company;
        if (company === 'CompanyA') {
            const companyA = dataStore_1.dataStore.loadCompanyA();
            res.json(companyA.users);
        }
        else if (company === 'CompanyB') {
            const companyB = dataStore_1.dataStore.loadCompanyB();
            res.json(companyB.users);
        }
        else if (company === 'MainCo') {
            const mainCo = dataStore_1.dataStore.loadMainCo();
            res.json(mainCo.users);
        }
        else {
            // Return all users
            const companyA = dataStore_1.dataStore.loadCompanyA();
            const companyB = dataStore_1.dataStore.loadCompanyB();
            const mainCo = dataStore_1.dataStore.loadMainCo();
            const allUsers = [...companyA.users, ...companyB.users, ...mainCo.users];
            res.json(allUsers);
        }
    }
    catch (error) {
        res.status(500).json({
            error: error instanceof Error ? error.message : 'Failed to get users',
        });
    }
});
// Get MainCo accounts with merge info
app.get('/api/mainco/accounts', (_req, res) => {
    try {
        const mainCo = dataStore_1.dataStore.loadMainCo();
        const accounts = mainCo.accounts.map((acc) => ({
            ...acc,
            merged_children_count: acc.merged_from ? acc.merged_from.length : 0,
        }));
        res.json(accounts);
    }
    catch (error) {
        res.status(500).json({
            error: error instanceof Error ? error.message : 'Failed to get MainCo accounts',
        });
    }
});
// Get account neighbors (contacts, opportunities)
app.get('/api/account/:id/neighbors', (req, res) => {
    try {
        const accountId = req.params.id;
        const account = dataStore_1.dataStore.getAccountById(accountId);
        if (!account) {
            return res.status(404).json({ error: 'Account not found' });
        }
        const contacts = dataStore_1.dataStore.getContactsByAccountId(accountId);
        const opportunities = dataStore_1.dataStore.getOpportunitiesByAccountId(accountId);
        res.json({
            account,
            contacts,
            opportunities,
        });
    }
    catch (error) {
        res.status(500).json({
            error: error instanceof Error ? error.message : 'Failed to get account neighbors',
        });
    }
});
// Get latest analysis results
app.get('/api/results/latest', (_req, res) => {
    try {
        const latestSim = dataStore_1.dataStore.loadLatestSimulation();
        if (!latestSim) {
            return res.json({ duplicates: [], summary: null, run_id: null, timestamp: null });
        }
        res.json(latestSim);
    }
    catch (error) {
        res.status(500).json({
            error: error instanceof Error ? error.message : 'Failed to get results',
        });
    }
});
// Get duplicates (legacy endpoint for backward compatibility)
app.get('/api/duplicates', (_req, res) => {
    try {
        const latestSim = dataStore_1.dataStore.loadLatestSimulation();
        if (!latestSim) {
            return res.json([]);
        }
        res.json(latestSim.duplicates);
    }
    catch (error) {
        res.status(500).json({
            error: error instanceof Error ? error.message : 'Failed to get duplicates',
        });
    }
});
// Resolve warning
app.post('/api/resolve-warning', (req, res) => {
    try {
        const { warningId, resolution } = req.body;
        if (!warningId || !resolution) {
            return res.status(400).json({
                success: false,
                message: 'warningId and resolution are required',
            });
        }
        // Store resolution (in a real system, this would be persisted)
        // For now, we'll just acknowledge the resolution
        res.json({
            success: true,
            message: 'Warning resolved successfully',
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : 'Failed to resolve warning',
        });
    }
});
// Merge companies with resolutions applied
app.post('/api/merge-companies', (req, res) => {
    try {
        const { resolutions } = req.body;
        if (!resolutions || !Array.isArray(resolutions)) {
            return res.status(400).json({
                success: false,
                message: 'resolutions array is required',
            });
        }
        const companyA = dataStore_1.dataStore.loadCompanyA();
        const companyB = dataStore_1.dataStore.loadCompanyB();
        let mainCo = dataStore_1.dataStore.loadMainCo();
        // Apply resolutions
        resolutions.forEach((resolution) => {
            const { warningId, resolution: resolutionData } = resolution;
            if (warningId.startsWith('amount_')) {
                // Apply amount resolution to opportunities
                const oppIds = warningId.replace('amount_', '').split('_');
                const oppA = companyA.opportunities.find(o => o.id === oppIds[0]);
                const oppB = companyB.opportunities.find(o => o.id === oppIds[1]);
                if (oppA && resolutionData.selectedAmount) {
                    oppA.amount = resolutionData.selectedAmount;
                }
                if (oppB && resolutionData.selectedAmount) {
                    oppB.amount = resolutionData.selectedAmount;
                }
            }
            else if (warningId.startsWith('missing_name_')) {
                // Apply name resolution to accounts
                const accountId = warningId.replace('missing_name_', '');
                const account = [...companyA.accounts, ...companyB.accounts].find(a => a.id === accountId);
                if (account && resolutionData.selectedName) {
                    account.name = resolutionData.selectedName;
                }
            }
            else if (warningId.startsWith('owner_conflict_')) {
                // Apply owner resolution
                const pairId = warningId.replace('owner_conflict_', '');
                const latestSim = dataStore_1.dataStore.loadLatestSimulation();
                const duplicate = latestSim?.duplicates.find(d => d.pair_id === pairId);
                if (duplicate && resolutionData.selectedOwner) {
                    // Update the winner account with selected owner
                    const winnerAccount = [...companyA.accounts, ...companyB.accounts].find(a => a.id === duplicate.winner_id);
                    if (winnerAccount) {
                        winnerAccount.owner_id = resolutionData.selectedOwner;
                    }
                }
            }
        });
        // Merge all accounts, contacts, opportunities, and users into MainCo
        mainCo.accounts = [...companyA.accounts, ...companyB.accounts];
        mainCo.contacts = [...companyA.contacts, ...companyB.contacts];
        mainCo.opportunities = [...companyA.opportunities, ...companyB.opportunities];
        mainCo.users = [...companyA.users, ...companyB.users];
        // Mark all accounts as merged
        mainCo.accounts.forEach(account => {
            account.source_company = 'MainCo';
        });
        // Save updated MainCo
        dataStore_1.dataStore.saveMainCo(mainCo);
        res.json({
            success: true,
            message: 'Companies merged successfully',
            counts: {
                accounts: mainCo.accounts.length,
                contacts: mainCo.contacts.length,
                opportunities: mainCo.opportunities.length,
                users: mainCo.users.length,
            },
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : 'Merge failed',
        });
    }
});
app.get('/api/warnings', (_req, res) => {
    try {
        const companyA = dataStore_1.dataStore.loadCompanyA();
        const companyB = dataStore_1.dataStore.loadCompanyB();
        const warnings = [];
        // Check for amount mismatches in opportunities with same names
        const allOppsA = companyA.opportunities;
        const allOppsB = companyB.opportunities;
        for (const oppA of allOppsA) {
            for (const oppB of allOppsB) {
                // Check for similar opportunity names
                if (oppA.name.toLowerCase().includes('acme') && oppB.name.toLowerCase().includes('acme')) {
                    if (Math.abs(oppA.amount - oppB.amount) > oppA.amount * 0.1) { // More than 10% difference
                        warnings.push({
                            id: `amount_${oppA.id}_${oppB.id}`,
                            type: 'amount_mismatch',
                            message: `Amount mismatch for similar opportunities: ${oppA.name} ($${oppA.amount.toLocaleString()}) vs ${oppB.name} ($${oppB.amount.toLocaleString()})`,
                            data: {
                                oppA,
                                oppB,
                                suggestedAmount: Math.max(oppA.amount, oppB.amount)
                            }
                        });
                    }
                }
            }
        }
        // Check for missing names (empty or null names)
        [...companyA.accounts, ...companyB.accounts].forEach(account => {
            if (!account.name || account.name.trim() === '') {
                warnings.push({
                    id: `missing_name_${account.id}`,
                    type: 'missing_name',
                    message: `Account ${account.id} is missing a name`,
                    data: {
                        account,
                        suggestedName: account.website ? account.website.replace('https://www.', '').replace('.com', '') : 'Unknown Company'
                    }
                });
            }
        });
        // Check for owner conflicts in duplicate accounts
        const latestSim = dataStore_1.dataStore.loadLatestSimulation();
        if (latestSim && latestSim.duplicates) {
            latestSim.duplicates.forEach(duplicate => {
                const ownerConflict = duplicate.conflicts.find(c => c.field === 'owner');
                if (ownerConflict) {
                    warnings.push({
                        id: `owner_conflict_${duplicate.pair_id}`,
                        type: 'owner_conflict',
                        message: `Owner conflict for ${duplicate.winner_data?.name}: ${ownerConflict.winner_value} vs ${ownerConflict.loser_value}`,
                        data: {
                            duplicate,
                            winnerOwner: ownerConflict.winner_value,
                            loserOwner: ownerConflict.loser_value
                        }
                    });
                }
            });
        }
        res.json({ warnings });
    }
    catch (error) {
        res.status(500).json({
            error: error instanceof Error ? error.message : 'Failed to get warnings',
        });
    }
});
app.get('/api/merge/preview/:winnerId/:loserId', (req, res) => {
    try {
        const { winnerId, loserId } = req.params;
        if (!winnerId || !loserId) {
            return res.status(400).json({
                error: 'winnerId and loserId are required',
            });
        }
        const preview = mergeEngine_1.mergeEngine.getMergePreview(winnerId, loserId);
        if (!preview.winner || !preview.loser) {
            return res.status(404).json({
                error: 'Winner or loser account not found',
            });
        }
        res.json(preview);
    }
    catch (error) {
        res.status(500).json({
            error: error instanceof Error ? error.message : 'Failed to get merge preview',
        });
    }
});
// Merge accounts
app.post('/api/merge', (req, res) => {
    try {
        const { winner_id, loser_id, mode } = req.body;
        if (!winner_id || !loser_id) {
            return res.status(400).json({
                success: false,
                message: 'winner_id and loser_id are required',
            });
        }
        // Perform merge
        mergeEngine_1.mergeEngine.mergeAccounts(winner_id, loser_id);
        // Record decision
        const decision = {
            pair_id: `${winner_id}_${loser_id}`,
            decision_type: 'merge',
            winner_id,
            loser_id,
            mode: mode || 'manual',
            timestamp: new Date().toISOString(),
        };
        dataStore_1.dataStore.addDecision(decision);
        res.json({
            success: true,
            message: 'Accounts merged successfully',
            merged_id: winner_id,
            timestamp: decision.timestamp,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : 'Merge failed',
        });
    }
});
// Reject match
app.post('/api/reject', (req, res) => {
    try {
        const { pair_id } = req.body;
        if (!pair_id) {
            return res.status(400).json({
                success: false,
                message: 'pair_id is required',
            });
        }
        // Record rejection decision
        const decision = {
            pair_id,
            decision_type: 'reject',
            timestamp: new Date().toISOString(),
        };
        dataStore_1.dataStore.addDecision(decision);
        res.json({
            success: true,
            message: 'Match rejected successfully',
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : 'Reject failed',
        });
    }
});
// Chat query
app.post('/api/chat', (req, res) => {
    try {
        const { message } = req.body;
        if (!message) {
            return res.status(400).json({
                error: 'message is required',
            });
        }
        const result = chatEngine_1.chatEngine.query(message);
        res.json(result);
    }
    catch (error) {
        res.status(500).json({
            error: error instanceof Error ? error.message : 'Chat query failed',
            answer: 'An error occurred while processing your query.',
        });
    }
});
// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 API endpoints:`);
    console.log(`   GET  /health`);
    console.log(`   POST /api/upload?company=CompanyA|CompanyB`);
    console.log(`   GET  /api/status`);
    console.log(`   POST /api/analyze`);
    console.log(`   GET  /api/results/latest`);
    console.log(`   POST /api/merge`);
    console.log(`   POST /api/reject`);
    console.log(`   GET  /api/mainco/accounts`);
    console.log(`   GET  /api/account/:id/neighbors`);
    console.log(`   POST /api/chat`);
    console.log(`   `);
    console.log(`   Legacy endpoints:`);
    console.log(`   POST /api/load`);
    console.log(`   POST /api/simulate`);
    console.log(`   GET  /api/overview`);
    console.log(`   GET  /api/accounts?company=CompanyA|CompanyB|MainCo`);
    console.log(`   GET  /api/duplicates`);
});
