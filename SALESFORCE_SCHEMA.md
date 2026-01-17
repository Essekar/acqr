# Salesforce Sales Cloud Schema

## Current Schema vs New Schema

### Current Schema (Generic)
```json
{
  "company": "CompanyA",
  "users": [...],
  "accounts": [...],
  "contacts": [...],
  "opportunities": [...]
}
```

### New Schema (Salesforce Sales Cloud)
```json
{
  "organization": "Cisco Systems",
  "salesReps": [...],
  "accounts": [...],
  "contacts": [...],
  "opportunities": [...]
}
```

## Salesforce Sales Cloud Data Model

### Sales Rep (User)
```json
{
  "id": "005xx0000000001",
  "name": "John Smith",
  "email": "john.smith@cisco.com",
  "title": "Senior Account Executive",
  "territory": "West Coast Enterprise",
  "quota": 2500000,
  "manager_id": "005xx0000000002"
}
```

### Account (Company/Customer)
```json
{
  "id": "001xx0000000001",
  "name": "Cisco Systems Inc",
  "website": "https://www.cisco.com",
  "industry": "Technology",
  "type": "Customer",
  "billing_street": "170 West Tasman Drive",
  "billing_city": "San Jose",
  "billing_state": "CA",
  "billing_country": "United States",
  "billing_postal_code": "95134",
  "annual_revenue": 51557000000,
  "employees": 83300,
  "owner_id": "005xx0000000001",
  "created_date": "2023-01-15T10:30:00Z"
}
```

### Contact (Person at Account)
```json
{
  "id": "003xx0000000001",
  "account_id": "001xx0000000001",
  "first_name": "Sarah",
  "last_name": "Johnson",
  "email": "sarah.johnson@cisco.com",
  "title": "VP of Engineering",
  "phone": "+1-408-526-4000",
  "department": "Engineering",
  "owner_id": "005xx0000000001"
}
```

### Opportunity (Deal/Sale)
```json
{
  "id": "006xx0000000001",
  "account_id": "001xx0000000001",
  "name": "Cisco - Network Infrastructure Upgrade",
  "stage": "Proposal/Price Quote",
  "amount": 850000,
  "probability": 75,
  "close_date": "2024-03-15",
  "type": "New Business",
  "lead_source": "Partner Referral",
  "description": "Complete network infrastructure upgrade including switches, routers, and security appliances",
  "owner_id": "005xx0000000001",
  "created_date": "2023-11-01T14:20:00Z",
  "next_step": "Technical review with customer IT team",
  "forecast_category": "Commit"
}
```

## Sample Data Files

### CompanyA: Cisco Systems
- **Organization**: Cisco Systems
- **Focus**: Network infrastructure, security, collaboration
- **Key Accounts**: Large enterprises, service providers
- **Opportunity Types**: Hardware sales, software licenses, services

### CompanyB: Splunk Inc  
- **Organization**: Splunk Inc
- **Focus**: Data analytics, security information, observability
- **Key Accounts**: Fortune 500, government, financial services
- **Opportunity Types**: Software licenses, cloud subscriptions, professional services

## Opportunity Comparison for Merges

When merging accounts, show:

### Opportunity Overlap Analysis
- **Same Opportunities**: Opportunities with similar names/descriptions
- **Different Opportunities**: Unique opportunities per company
- **Missing Information**: Opportunities with incomplete data
- **Value Comparison**: Total pipeline value per company
- **Stage Distribution**: Breakdown by sales stage
- **Timeline Conflicts**: Overlapping close dates

### Example Merge Analysis
```
Merging: Cisco Systems (CompanyA) + Cisco Inc (CompanyB)

Opportunity Analysis:
✅ Same (2): 
  - Network Infrastructure Upgrade ($850K vs $920K)
  - Security Platform Renewal ($450K vs $450K)

🔄 Different (5):
  CompanyA Only:
  - Data Center Modernization ($1.2M)
  - Collaboration Suite ($300K)
  - Wireless Upgrade ($180K)
  
  CompanyB Only:
  - Cloud Migration ($750K)
  - SD-WAN Implementation ($600K)

⚠️ Missing Info (3):
  - Network Refresh (missing probability in CompanyA)
  - Security Audit (missing next steps in CompanyB)
  - Training Services (missing close date in both)

💰 Total Value:
  CompanyA: $2.98M (8 opportunities)
  CompanyB: $2.72M (6 opportunities)
  Combined: $5.7M (12 unique opportunities)
```

## Implementation Changes Needed

1. **Update Schema Validation**: Accept both old and new formats
2. **Update Data Generators**: Create Salesforce-realistic data
3. **Update Merge Logic**: Add opportunity comparison
4. **Update Frontend**: Show opportunity analysis in merge view
5. **Create Sample Files**: Cisco and Splunk datasets