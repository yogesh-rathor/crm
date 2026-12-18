# CRM Data Entry Guide - Quick Start

Your CRM is ready to use! Here's how to start entering and managing your sales data.

## Current Status

✅ **Backend**: Running on `http://localhost:8000`
✅ **Frontend**: Running on `http://localhost:3001`
✅ **Sample Data**: 4 leads with $365K total pipeline value
✅ **New Lead Form**: Ready to use

---

## Quick Start: Adding Your First Lead

### Step 1: Open the CRM
1. Go to `http://localhost:3001` in your browser
2. Click on **Sales** in the left sidebar
3. Select **Leads** to view all leads

### Step 2: Create a New Lead
1. Click the **+ Add Lead** button (top right)
2. Fill in the form with lead information:

| Field | Required | Example |
|-------|----------|---------|
| **Company Name** | ✅ Yes | Acme Corp |
| **Contact Person** | ✅ Yes | John Smith |
| **Email** | ✅ Yes | john@acme.com |
| **Phone** | Optional | +1 (555) 123-4567 |
| **Deal Value** | Optional | 50000 |
| **Stage** | Auto-filled | Qualification, Discovery, Proposal, Negotiation, Closed |
| **Win Probability** | Optional (0-100%) | 75 |
| **Lead Source** | Optional | Referral, Cold Call, Email, Website, etc. |
| **Status** | Auto-filled | Active, Inactive, Lost |
| **Notes** | Optional | Additional details about the lead |

### Step 3: Submit
1. Click **Create Lead**
2. You'll be redirected to the leads list
3. Your new lead appears immediately

---

## Sample Data Already Loaded

Your CRM has 4 sample leads ready to explore:

### 1. **Acme Corp** - $50K Deal
- Contact: John Smith
- Email: john@acme.com
- Stage: Negotiation (75% probability)
- Notes: Hot lead, high priority account

### 2. **Tech Innovations Inc** - $75K Deal
- Contact: Sarah Johnson
- Email: sarah@techinnovations.com
- Stage: Qualification (45% probability)
- Notes: Initial meeting completed, waiting for proposal

### 3. **Global Solutions Ltd** - $120K Deal
- Contact: Mike Chen
- Email: mike@globalsolutions.com
- Stage: Proposal (60% probability)
- Notes: Enterprise client, complex requirements

### 4. **Tech Solutions Inc** - $120K Deal (Just Added)
- Contact: Jane Doe
- Email: jane@techsolutions.com
- Stage: Discovery (60% probability)
- Source: Referral

---

## Key CRM Features

### View All Leads
- **Dashboard Tab**: Shows pipeline summary
  - Total Leads: 4
  - Pipeline Value: $365K
  - Average Win Rate: 59%
  - Follow-ups Due: 0

### Lead Details
- Click any lead company name to see full details
- View contact info, deal value, stage, win probability
- See all notes attached to the lead

### Export Data
- Go to **Lead Import & Export** page
- Click **Download CSV** to export all leads
- Perfect for analysis or sharing with your team

### Filter & Search
- Table view on desktop shows all lead information
- Mobile card view for easy browsing on phones
- Leads sorted by company name

---

## CRM Architecture

### Frontend (Next.js 14)
- **URL**: http://localhost:3001
- **Purpose**: User interface for data entry and viewing
- **Tech**: React with TypeScript, Tailwind CSS
- **Features**:
  - Responsive design (mobile + desktop)
  - Real-time data sync
  - Form validation

### Backend (FastAPI)
- **URL**: http://localhost:8000
- **Purpose**: Data storage and API endpoints
- **Tech**: Python FastAPI with in-memory mock storage
- **Current Mode**: Mock backend (uses main_mock.py)
  - No database needed
  - Perfect for development & testing
  - All data stored in application memory

### API Endpoints

**Leads**:
- `GET /leads` - Get all leads
- `POST /leads` - Create new lead
- `GET /leads/{id}` - Get specific lead
- `PUT /leads/{id}` - Update lead
- `DELETE /leads/{id}` - Delete lead

**Example - Create a Lead via API**:
```bash
curl -X POST http://localhost:8000/leads \
  -H "Content-Type: application/json" \
  -d '{
    "company": "Your Company",
    "contact": "Contact Name",
    "email": "email@example.com",
    "phone": "+1 (555) 123-4567",
    "deal_value": 50000,
    "stage": "Discovery",
    "probability": 60,
    "status": "active",
    "notes": "Your notes"
  }'
```

---

## How to Add More Leads

### Method 1: Web Form (Easiest)
1. Go to `http://localhost:3001`
2. Click Sales → Leads → + Add Lead
3. Fill form and click Create Lead

### Method 2: CSV Import (Coming Soon)
- Excel/CSV file support
- Bulk upload multiple leads
- Feature in development

### Method 3: API (Advanced)
- POST to `http://localhost:8000/leads`
- Send JSON with lead data
- Useful for integrations

---

## Field Reference

### Deal Stages
- **Qualification**: Initial lead assessment
- **Discovery**: Understanding customer needs
- **Proposal**: Sent quote or proposal
- **Negotiation**: Finalizing terms
- **Closed**: Deal won or lost

### Lead Sources
- Referral
- Cold Call
- Email Campaign
- Website
- Trade Show
- Social Media
- Other

### Status Options
- **Active**: Currently pursuing
- **Inactive**: Not being worked
- **Lost**: Deal fell through

### Win Probability
- 0-25%: Long shot
- 25-50%: Possible
- 50-75%: Likely
- 75-100%: Almost certain

---

## Important Notes

### Data Persistence
- **Current Setup**: Data is stored in application memory
- **Restart Behavior**: All data resets when backend restarts
- **For Production**: Configure Supabase PostgreSQL database

### Next Steps
1. ✅ **Now**: Add your own leads via the form
2. ✅ **Now**: Export data as CSV
3. 🔜 **Soon**: Follow-ups, Conversations, Activities
4. 🔜 **Later**: Supabase integration for persistent data

---

## Troubleshooting

### "Could not load leads" Error
- Backend might have crashed
- Restart: `python -m uvicorn main_mock:app --reload --port 8000`

### Form Won't Submit
- Check all required fields (Company, Contact, Email)
- Email must be valid format
- Try refreshing the page

### Data Disappeared
- Application was restarted (in-memory storage)
- Use Supabase integration for permanent data storage

---

## Support & Next Steps

### For Development
- Backend code: `/backend/main_mock.py`
- Frontend code: `/frontend/app/dashboard/sales/leads/`
- API client: `/frontend/lib/api.ts`

### For Production
1. Configure Supabase PostgreSQL
2. Update `backend/main.py` with real database
3. Deploy frontend to Vercel
4. Deploy backend to Railway

### Contact
- Backend: http://localhost:8000
- Frontend: http://localhost:3001
- Docs: See RAILWAY_FIX.md for deployment details

---

## Success Checklist

- ✅ Frontend loads at http://localhost:3001
- ✅ Backend healthy at http://localhost:8000/health
- ✅ Sample leads visible (4 leads shown)
- ✅ Can create new leads via form
- ✅ Can export leads as CSV
- ✅ Total pipeline value: $365K

🚀 **Ready to go! Start adding your sales leads now!**
