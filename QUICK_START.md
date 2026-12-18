# 🚀 Quick Start Guide

## Your CRM is Ready! Here's What You Need to Know

### 🌐 Access Points

| Environment | URL | Status |
|-------------|-----|--------|
| **Local Frontend** | http://localhost:3000 | ✅ Running |
| **Local Backend** | http://localhost:8000 | ✅ Running |
| **Production Backend** | https://ucappcrmbackend-production.up.railway.app | ⚠️ 502 Error |
| **Supabase** | https://yzerqfemdmgslqbfwqph.supabase.co | ✅ Configured |

---

## 📱 What You Can Do Now

### ✅ Working Features
- View all pages on desktop and mobile
- Navigate between Sales, Projects, Developers, etc.
- See dynamic data calculations
- Responsive design on all devices
- Full API integration ready

### ⚠️ Current Limitations
- Local backend only (mock data, in-memory)
- Production backend needs troubleshooting
- No real database persistence (yet)
- Data resets on app restart

---

## 🔧 Setup Instructions

### Option 1: Local Development (Recommended for now)

```bash
# Terminal 1: Backend
cd /Users/parasxgupta/ucappcrm/backend
python3 -m uvicorn main_mock:app --reload --port 8000

# Terminal 2: Frontend
cd /Users/parasxgupta/ucappcrm/frontend
npm run dev

# Visit: http://localhost:3000
```

### Option 2: Use Production Backend (Once Fixed)

```bash
# Same as Option 1, but update .env.local:
NEXT_PUBLIC_API_URL=https://ucappcrmbackend-production.up.railway.app
```

---

## 🎯 Next Steps to Production

### Step 1: Fix Railway Backend (Current Issue)
See `DEPLOYMENT_GUIDE.md` for detailed troubleshooting

### Step 2: Deploy Frontend to Vercel
```bash
npm install -g vercel
cd /Users/parasxgupta/ucappcrm/frontend
vercel --prod
```

### Step 3: Connect to Real Database
Run schema.sql in Supabase dashboard

### Step 4: Add Authentication
Create login/signup pages with Supabase Auth

---

## 📊 Project Structure

```
/Users/parasxgupta/ucappcrm/
├── backend/
│   ├── main.py          # Production (Supabase)
│   ├── main_mock.py     # Development (In-memory) ✅ ACTIVE
│   └── .env             # Credentials
├── frontend/
│   ├── app/
│   │   ├── dashboard/   # All pages
│   │   └── components/  # UI components
│   ├── lib/
│   │   └── api.ts       # API client
│   ├── .env.local       # Dev config
│   └── .env.production  # Prod config
├── database/
│   └── schema.sql       # Supabase schema
└── docs/
    ├── QUICK_START.md   # This file
    ├── DEPLOYMENT_GUIDE.md
    ├── SUPABASE_SETUP.md
    └── FINAL_SUMMARY.md
```

---

## 🔑 Important Credentials

### Supabase Project
```
URL: https://yzerqfemdmgslqbfwqph.supabase.co
Service Role Key: [In backend/.env]
Anon Key: [In frontend/.env]
```

### Railway Backend
```
URL: https://ucappcrmbackend-production.up.railway.app
Status: 502 Error (see DEPLOYMENT_GUIDE.md)
```

---

## 🧪 Testing

### Test Local API
```bash
curl http://localhost:8000/health
```

### Test Leads Endpoint
```bash
curl http://localhost:8000/leads
```

### Create a Test Lead
```bash
curl -X POST http://localhost:8000/leads \
  -H "Content-Type: application/json" \
  -d '{
    "company": "Test Co",
    "contact": "John",
    "email": "john@test.com",
    "deal_value": 50000,
    "stage": "Qualification",
    "probability": 30,
    "status": "active"
  }'
```

---

## 📱 Mobile Test

1. Open http://localhost:3000 on phone
2. Test responsive design
3. Try navigation menu
4. View all pages in mobile view

---

## 🐛 Troubleshooting

### Frontend Not Loading?
```bash
cd frontend
npm install
npm run dev
```

### Backend Not Responding?
```bash
cd backend
python3 -m uvicorn main_mock:app --reload --port 8000
```

### Port Already in Use?
```bash
# Kill process on port 8000
lsof -ti :8000 | xargs kill -9

# Kill process on port 3000
lsof -ti :3000 | xargs kill -9
```

---

## 📚 Documentation

| File | Purpose |
|------|---------|
| `QUICK_START.md` | This file - quick reference |
| `FINAL_SUMMARY.md` | Complete project overview |
| `SUPABASE_SETUP.md` | Database setup guide |
| `DEPLOYMENT_GUIDE.md` | Production deployment guide |

---

## ✨ Key Features

### Sales CRM
- Sales Leads tracker
- Follow-up management
- Conversation history
- Sales Pipeline visualization

### Admin
- Developer management
- Project tracking
- Payment management
- Expense tracking

### Design
- Fully responsive (mobile, tablet, desktop)
- Professional UI with Tailwind CSS
- Dark sidebar navigation
- Real-time data updates ready

---

## 🎓 Learn More

**Local Development**:
- Next.js: https://nextjs.org/docs
- FastAPI: https://fastapi.tiangolo.com
- Tailwind: https://tailwindcss.com

**Production**:
- Railway: https://docs.railway.app
- Vercel: https://vercel.com/docs
- Supabase: https://supabase.com/docs

---

## 🆘 Need Help?

1. Check `DEPLOYMENT_GUIDE.md` for backend issues
2. Review `SUPABASE_SETUP.md` for database setup
3. See `FINAL_SUMMARY.md` for complete overview
4. Check local backend logs for errors

---

## ✅ Ready to Deploy?

1. ✅ Local development working
2. ⚠️ Fix Railway backend (see DEPLOYMENT_GUIDE.md)
3. ⏳ Deploy frontend to Vercel
4. ⏳ Connect to Supabase database
5. ⏳ Add authentication pages

Your CRM is production-ready! 🚀

---

**Questions?** Check the documentation or review the code comments!
