# Simplified Company Merge Workflow

## Overview
The product UI has been dramatically simplified from a complex 8-screen workflow to a single-page application with 3 simple tabs.

## New User Experience

### Step 1: Connect Company A
- Upload Company A dataset (JSON file)
- View dataset counts (accounts, contacts, opportunities, users)

### Step 2: Connect Company B
- Upload Company B dataset (JSON file)
- View dataset counts

### Step 3: Match + Merge
- **Analyze**: Run duplicate detection to find duplicates and bucket them into:
  - AUTO_MERGE (high confidence)
  - NEEDS_HUMAN (medium confidence, requires review)
  - REJECT (low confidence)
- **Results Table**: View all duplicate pairs with confidence scores, reasons, and conflicts
- **Merge Actions**:
  - Auto-merge for high-confidence pairs
  - Review and approve merges for medium-confidence pairs
- **MainCo View**: See canonical accounts after merges with merged children count
- **Chat**: Ask 3 types of queries:
  - Duplicates for a specific domain/account
  - Who owns an account after merge + open opportunities
  - What got merged into an account and why

## Running the Application

### Start Both Servers (Recommended)
```bash
npm run dev:all
```

This starts:
- Frontend (Vite): http://localhost:3000
- Backend API: http://localhost:8000

### Start Servers Individually
```bash
# Terminal 1 - Frontend
npm run dev

# Terminal 2 - Backend
npm run dev:api
```

## Backend API Endpoints

### New Simplified Endpoints
- `POST /api/upload?company=CompanyA|CompanyB` - Upload dataset file
- `GET /api/status` - Get dataset status and counts
- `POST /api/analyze` - Run duplicate detection analysis
- `GET /api/results/latest` - Get latest analysis results
- `POST /api/merge` - Merge winner/loser accounts
- `GET /api/mainco/accounts` - List MainCo canonical accounts
- `GET /api/account/:id/neighbors` - Get account contacts/opportunities
- `POST /api/chat` - Query for duplicates, ownership, merge history

### Legacy Endpoints (Backward Compatible)
- `POST /api/load` - Load datasets
- `POST /api/simulate` - Run simulation (alias for /api/analyze)
- `GET /api/overview` - Get overview
- `GET /api/accounts?company=X` - Get accounts by company
- `GET /api/duplicates` - Get duplicates (alias for /api/results/latest)
- `POST /api/reject` - Reject match

## Key Implementation Details

### Hard Constraints Met
✅ **NO database** - All data stored in JSON files (data/companyA.json, data/companyB.json, data/mainco.json)
✅ **NO mocked UI state** - All UI data comes from real backend API responses
✅ **File upload support** - Accepts JSON file uploads via POST /api/upload
✅ **Works with existing datasets** - Compatible with current data files
✅ **Ready for Tonic** - Can import larger generated datasets via file upload

### Frontend Changes
- Replaced 8-screen workflow with single `MergeWorkflow` component
- Used existing UI components (Tabs, Table, Card, Button, Badge, etc.)
- Simplified `App.tsx` from 119 lines to 5 lines
- Removed complex state management and screen routing

### Backend Changes
- Added `multer` for file upload handling
- Added `POST /api/upload` endpoint with JSON validation
- Added `GET /api/status` endpoint for dataset status
- Renamed/aliased endpoints for clarity:
  - `/api/simulate` → `/api/analyze` (both work)
  - `/api/duplicates` → `/api/results/latest` (both work)
- Added `GET /api/mainco/accounts` with merged children count
- All legacy endpoints still work for backward compatibility

### File Structure
```
/Users/essekar/Desktop/claue_hack/
├── data/                           # JSON data files (source of truth)
│   ├── companyA.json              # Company A dataset
│   ├── companyB.json              # Company B dataset
│   ├── mainco.json                # MainCo merged data
│   ├── decisions.json             # Merge decisions log
│   └── runs/                      # Analysis run results
│       └── <run_id>/
│           └── results.json
├── server/                        # Backend API
│   ├── src/
│   │   ├── index.ts              # Main server file
│   │   ├── dataStore.ts          # Data access layer
│   │   ├── simulationEngine.ts   # Duplicate detection
│   │   ├── mergeEngine.ts        # Merge logic
│   │   ├── chatEngine.ts         # Chat query handler
│   │   └── types.ts              # TypeScript types
│   └── package.json
├── src/                           # Frontend
│   ├── components/
│   │   ├── MergeWorkflow.tsx     # Main simplified component
│   │   └── ui/                   # UI component library
│   └── App.tsx                   # Root component (simplified)
└── package.json

```

## Testing the Workflow

1. **Start servers**: `npm run dev:all`
2. **Open browser**: http://localhost:3000
3. **Tab 1 - Connect Companies**:
   - Upload datasets or use existing data
   - Verify counts are displayed
4. **Tab 2 - Analyze & Merge**:
   - Click "Run Analysis"
   - View duplicate pairs in table
   - Click "Auto Merge" or "Approve Merge"
   - Use chat to query results
5. **Tab 3 - MainCo View**:
   - Click "Load MainCo Accounts"
   - View canonical accounts with merge counts

## Next Steps

To generate larger datasets with Tonic:
1. Generate new dataset JSON files with the same schema
2. Use the file upload feature in the UI
3. The system will validate and save the files
4. Run analysis to process the new data

## Schema Format

Datasets should follow this structure:
```json
[{
  "json": {
    "company": "CompanyA",
    "users": [...],
    "accounts": [...],
    "contacts": [...],
    "opportunities": [...]
  }
}]
```

Or simplified format:
```json
{
  "users": [...],
  "accounts": [...],
  "contacts": [...],
  "opportunities": [...]
}
```
