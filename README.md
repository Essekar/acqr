# Salesforce Post-Acquisition Integration Simulator

A fully working demo of a Salesforce post-acquisition integration workflow with REAL data and REAL scenarios. This simulator helps visualize and manage the process of merging two Salesforce orgs (CompanyA and CompanyB) into a unified MainCo org.

## Features

- **Real Data Processing**: Uses JSON-based datasets for CompanyA and CompanyB Salesforce orgs
- **Intelligent Duplicate Detection**: Automatically classifies duplicate accounts into AUTO_MERGE, NEEDS_HUMAN, REJECT
- **Explainable AI**: Every duplicate detection includes confidence scores, reasons, and detected conflicts
- **Human-in-the-Loop**: Review and approve/reject merges with full transparency
- **Grounded Chat Interface**: Ask questions about duplicates, ownership, and merge history
- **Persistent Decision Tracking**: All merge/reject decisions are saved

## Quick Start

### Installation

```bash
# Install root dependencies (frontend)
npm install

# Install server dependencies (backend)
cd server && npm install && cd ..
```

### Run the Application

```bash
# Run both frontend and backend concurrently (recommended)
npm run dev:all
```

Or run separately:
```bash
# Terminal 1 - Frontend (port 3000+ or next available)
npm run dev

# Terminal 2 - Backend (port 8000)
npm run dev:api
```

### Access
- Frontend: http://localhost:3002 (or next available port)
- Backend API: http://localhost:8000

**Note**: If you get "command not found" for `dev:all`, make sure you ran `npm install` in the root directory to install the `concurrently` package.

## Usage Flow

1. **Login** → Dashboard
2. **Dashboard**: View statistics, try chat queries
3. **New Acquisition** → Fill form → Connect
4. **Data Sync**: Watch simulation run
5. **Discrepancies**: Review and merge/reject duplicates
6. **Chat**: Query merged data

## Demo Scenarios

### AUTO_MERGE (Green button)
- Acme Corporation: Exact domain match, no conflicts

### NEEDS_HUMAN (Orange button)
- GlobalTech Industries: Same domain, different country/industry

### REJECT
- TechStart variations: Different domains, low similarity

## API Endpoints

- `GET /health` - Health check
- `POST /api/load` - Load datasets
- `POST /api/simulate` - Run simulation
- `GET /api/overview` - Get statistics
- `GET /api/duplicates` - Get simulation results
- `POST /api/merge` - Merge accounts
- `POST /api/reject` - Reject match
- `POST /api/chat` - Query data

## Chat Examples

- "duplicates for acmecorp.com"
- "who owns Acme Corporation and what opportunities are open?"
- "what got merged into Acme Corporation and why?"

## Project Structure

```
claue_hack/
├── data/                    # JSON data persistence
│   ├── companyA.json       # Source org A
│   ├── companyB.json       # Source org B
│   ├── mainco.json         # Merged graph
│   └── decisions.json      # User decisions
├── server/                  # Backend API
│   └── src/
│       ├── index.ts        # Express server
│       ├── simulationEngine.ts  # Duplicate detection
│       ├── mergeEngine.ts  # Merge logic
│       └── chatEngine.ts   # Chat queries
└── src/                     # Frontend
    └── components/screens/ # UI screens
```

## Troubleshooting

### Port already in use
```bash
lsof -ti:8000 | xargs kill -9  # Backend
lsof -ti:5173 | xargs kill -9  # Frontend
```

### No duplicates showing
```bash
curl -X POST http://localhost:8000/api/simulate
```

Built with ❤️ for Salesforce post-acquisition integration workflows