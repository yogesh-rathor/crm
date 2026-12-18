# Quick Start Guide

Get your CRM up and running in 5 minutes!

## Prerequisites

- Node.js 18+
- Python 3.11+
- Supabase account (free tier available)

## 1. Supabase Setup (5 minutes)

1. Go to https://supabase.com and sign up
2. Create a new project
3. Wait for initialization to complete
4. Go to **Settings** → **API** and copy:
   - **Project URL** (save as `SUPABASE_URL`)
   - **Anon Public Key** (save as `SUPABASE_ANON_KEY`)
   - **JWT Secret** (save as `SUPABASE_JWT_SECRET`)

5. Go to **SQL Editor** → **New Query**
6. Copy the entire contents of `backend/migrations/001_initial_schema.sql`
7. Paste and click **Run** (wait for completion)

## 2. Backend Setup (3 minutes)

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```
SUPABASE_URL=your-url-here
SUPABASE_ANON_KEY=your-key-here
SUPABASE_JWT_SECRET=your-secret-here
FRONTEND_URL=http://localhost:3000
```

Install and run:
```bash
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

Backend is now running at http://localhost:8000

## 3. Frontend Setup (3 minutes)

```bash
cd frontend
cp .env.example .env.local
```

Edit `frontend/.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_SUPABASE_URL=your-url-here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key-here
```

Install and run:
```bash
npm install
npm run dev
```

Frontend is now running at http://localhost:3000

## 4. Test It Out!

1. Open http://localhost:3000
2. Click "Create Account"
3. Sign up with any email/password
4. Click "Sign In"
5. Go to Clients and add a test client
6. Go to Projects and create a test project

## Directory Structure

```
ucappcrm/
├── backend/           # FastAPI backend
│   ├── main.py       # All backend logic
│   └── requirements.txt
├── frontend/         # Next.js frontend
│   └── app/          # All frontend pages
└── README.md         # Full documentation
```

## Common Commands

**Backend:**
- Run: `cd backend && python -m uvicorn main:app --reload`
- Install deps: `cd backend && pip install -r requirements.txt`

**Frontend:**
- Run: `cd frontend && npm run dev`
- Build: `cd frontend && npm run build`
- Install deps: `cd frontend && npm install`

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Connection refused" | Make sure both backend and frontend are running |
| "Invalid credentials" | Check your Supabase credentials in .env files |
| "Port already in use" | Change the port in the respective server config |
| "Database error" | Ensure migrations were run in Supabase SQL Editor |

## Deploy to Railway

See `DEPLOYMENT.md` for step-by-step deployment instructions.

## Need Help?

- 📖 Full docs: See `README.md`
- 🚀 Deployment: See `DEPLOYMENT.md`
- 💻 Backend: https://fastapi.tiangolo.com
- ⚛️ Frontend: https://nextjs.org/docs
- 🗄️ Database: https://supabase.com/docs

## Next Steps

After getting familiar with the basic setup:

1. **Add more fields** to clients/projects (edit database schema + API)
2. **Create components** for better UI organization
3. **Add validation** to forms
4. **Set up tests** for backend and frontend
5. **Deploy to Railway** using DEPLOYMENT.md

Enjoy building! 🚀
