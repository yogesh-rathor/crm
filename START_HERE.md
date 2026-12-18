# 🚀 START HERE

Welcome to your Client Management CRM! This guide will get you started in minutes.

## What You Have

You now have a **complete, production-ready CRM system** with:
- ✅ FastAPI backend
- ✅ Next.js frontend  
- ✅ Supabase database
- ✅ Deployment ready for Railway

## Three Ways to Get Started

### Option 1: Quick Local Setup (5 minutes)

```bash
# 1. Setup Supabase (get credentials)
# Go to supabase.com → Create project → Copy URL & keys

# 2. Configure
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
# Edit both files with your Supabase credentials

# 3. Run database migrations
# Go to Supabase SQL Editor → Run backend/migrations/001_initial_schema.sql

# 4. Start backend (Terminal 1)
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload

# 5. Start frontend (Terminal 2)
cd frontend
npm install
npm run dev
```

**Access at:** http://localhost:3000

---

### Option 2: Docker Setup (3 commands)

```bash
# 1. Setup Supabase (same as above)

# 2. Configure environment
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
# Edit both files with your Supabase credentials

# 3. Run everything
docker-compose up
```

**Access at:** http://localhost:3000

---

### Option 3: Automated Setup Script

```bash
./setup.sh
# Then configure your Supabase credentials
```

---

## What to Do Next

### 1️⃣ Read the Quick Start (5 min read)
See `QUICKSTART.md` for step-by-step instructions

### 2️⃣ Deploy to Railway (20 min read)
See `DEPLOYMENT.md` for production deployment

### 3️⃣ Understand Configuration (15 min read)
See `CONFIGURATION.md` for all available settings

### 4️⃣ Full Documentation (30 min read)
See `README.md` for complete information

---

## Quick Reference

### Backend API
Base URL: `http://localhost:8000`

**Key endpoints:**
- `POST /auth/signup` - Create account
- `POST /auth/login` - Login
- `GET /clients` - List clients
- `POST /clients` - Add client
- `GET /projects` - List projects
- `POST /projects` - Add project

See `README.md` for full API reference.

### Frontend Pages
- `/` - Landing page
- `/auth/signup` - Create account
- `/auth/login` - Sign in
- `/dashboard` - Main dashboard
- `/dashboard/clients` - Manage clients
- `/dashboard/projects` - Manage projects

---

## Checklist: Before You Deploy

**Local Testing:**
- [ ] Backend runs without errors
- [ ] Frontend loads at localhost:3000
- [ ] Can create account
- [ ] Can login
- [ ] Can create a client
- [ ] Can create a project
- [ ] Can see clients and projects in list

**Before Production:**
- [ ] All environment variables set correctly
- [ ] Database migrations run in Supabase
- [ ] Read DEPLOYMENT.md completely
- [ ] GitHub repository is up to date
- [ ] Railway account created

---

## Common Issues & Fixes

| Problem | Solution |
|---------|----------|
| "Connection refused" | Check if both backend and frontend are running |
| "Invalid credentials" | Verify Supabase URL and keys in .env files |
| "Port 3000 in use" | Kill process: `lsof -i :3000 \| grep -v PID \| awk '{print $2}' \| xargs kill -9` |
| "Port 8000 in use" | Kill process: `lsof -i :8000 \| grep -v PID \| awk '{print $2}' \| xargs kill -9` |
| "Database error" | Ensure migrations were run in Supabase |
| npm install fails | Delete node_modules: `rm -rf frontend/node_modules` and retry |

---

## Project Structure Overview

```
Your CRM has 3 main parts:

Backend (FastAPI)
├── Authentication
├── Client management
└── Project management

Frontend (Next.js)
├── Landing page
├── Auth pages (signup/login)
└── Dashboard (clients & projects)

Database (Supabase)
├── Users (via auth)
├── Clients table
└── Projects table
```

---

## Development Tips

### Hot Reload
- Backend: Already enabled with `--reload` flag
- Frontend: Automatic with Next.js dev server

### Database Changes
1. Update SQL in `backend/migrations/`
2. Run in Supabase SQL Editor
3. Update Python models in `backend/main.py`
4. Update TypeScript types in `frontend/`

### Add New Features
1. Add endpoint to backend
2. Add page to frontend
3. Test locally
4. Deploy to Railway

---

## Support & Help

### Stuck?
1. Check `QUICKSTART.md` for setup
2. Check `DEPLOYMENT.md` for deployment
3. Check `README.md` for full docs
4. Check `CONFIGURATION.md` for config

### Learning Resources
- **Backend:** https://fastapi.tiangolo.com
- **Frontend:** https://nextjs.org/docs
- **Database:** https://supabase.com/docs
- **Deploy:** https://docs.railway.app

### File Navigation Guide
- 📖 `README.md` - Everything about your CRM
- ⚡ `QUICKSTART.md` - 5-minute setup
- 🚀 `DEPLOYMENT.md` - Deploy to Railway
- ⚙️ `CONFIGURATION.md` - All configuration options
- 📋 `PROJECT_SUMMARY.md` - Project overview
- ✅ `FILES_CREATED.md` - What was created

---

## You're Ready! 🎉

Your CRM is complete and ready to:
- ✅ Run locally
- ✅ Deploy to production
- ✅ Manage clients
- ✅ Track projects
- ✅ Scale with your business

Pick an option above and get started!

---

**Questions?** Check the docs in this order:
1. QUICKSTART.md
2. README.md
3. DEPLOYMENT.md
4. CONFIGURATION.md

**Happy coding! 💻**
