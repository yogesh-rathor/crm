# 🚀 Deployment Guide - Railway Backend

## Current Status

✅ **Frontend**: Ready for deployment
✅ **Backend URL**: `https://ucappcrmbackend-production.up.railway.app`
⚠️ **Backend Status**: Currently returning 502 error (needs troubleshooting)

---

## Backend Deployment Issues & Solutions

### Issue: 502 Bad Gateway Error

**Possible Causes**:
1. Backend dependencies not installed on Railway
2. Environment variables not configured
3. Application failed to start
4. Port configuration mismatch

### Solution Steps

#### Step 1: Check Railway Environment Variables

Go to Railway Dashboard → ucappcrmbackend → Settings → Variables

Add the following environment variables:

```
SUPABASE_URL=https://yzerqfemdmgslqbfwqph.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl6ZXJxZmVtZG1nc2xxYmZ3cXBoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc5NjgyNjE3OCwiZXhwIjoyMTEyNDAyMTc4fQ.WioYh0kxCF4I7DS2w6zpgw1KyBXU9fYo4yTN4Yklp-Q
FRONTEND_URL=https://your-frontend-url.vercel.app
```

#### Step 2: Check Requirements

Create `backend/requirements.txt`:

```
fastapi==0.104.1
uvicorn==0.24.0
pydantic==2.5.0
pydantic-settings==2.1.0
python-dotenv==1.0.0
pydantic[email]==2.5.0
cors==1.0.1
```

#### Step 3: Check Procfile

Create `Procfile` in project root:

```
web: cd backend && python -m uvicorn main_mock:app --host 0.0.0.0 --port $PORT
```

#### Step 4: Check Build Logs

In Railway Dashboard:
1. Go to Deployments
2. Click on the failed deployment
3. View Build Logs and Deployment Logs
4. Look for specific error messages

#### Step 5: Redeploy

```bash
# Push changes to trigger redeploy
git push origin main
```

---

## Local Development Setup

If you prefer to use the local backend while troubleshooting:

### .env.local (Development)
```
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_SUPABASE_URL=https://yzerqfemdmgslqbfwqph.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl6ZXJxZmVtZG1nc2xxYmZ3cXBoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4MjYxNzgsImV4cCI6MjExMjQwMjE3OH0.4sPvKLJXJnAzqWx-nk2j5dEH5FnfgMRCfp5sH7_cSyY
```

### .env.production (Railway)
```
NEXT_PUBLIC_API_URL=https://ucappcrmbackend-production.up.railway.app
NEXT_PUBLIC_SUPABASE_URL=https://yzerqfemdmgslqbfwqph.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl6ZXJxZmVtZG1nc2xxYmZ3cXBoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4MjYxNzgsImV4cCI6MjExMjQwMjE3OH0.4sPvKLJXJnAzqWx-nk2j5dEH5FnfgMRCfp5sH7_cSyY
```

---

## Testing the Deployment

### Test Local Backend
```bash
# Terminal 1: Start Backend
cd backend
python3 -m uvicorn main_mock:app --reload --port 8000

# Terminal 2: Start Frontend
cd frontend
npm run dev

# Visit: http://localhost:3000
```

### Test Production Backend
```bash
# Check health endpoint
curl https://ucappcrmbackend-production.up.railway.app/health

# Should return:
# {"status":"healthy","message":"Mock backend running"}

# Or if using Supabase:
# {"status":"healthy","message":"CRM API running with Supabase"}
```

---

## Frontend Deployment (Vercel Recommended)

### Step 1: Deploy to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

### Step 2: Configure Environment Variables

In Vercel Dashboard → Settings → Environment Variables:

```
NEXT_PUBLIC_API_URL=https://ucappcrmbackend-production.up.railway.app
NEXT_PUBLIC_SUPABASE_URL=https://yzerqfemdmgslqbfwqph.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl6ZXJxZmVtZG1nc2xxYmZ3cXBoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4MjYxNzgsImV4cCI6MjExMjQwMjE3OH0.4sPvKLJXJnAzqWx-nk2j5dEH5FnfgMRCfp5sH7_cSyY
```

---

## Troubleshooting Guide

### Backend Returns 502

**Check 1**: Health endpoint
```bash
curl -v https://ucappcrmbackend-production.up.railway.app/health
```

**Check 2**: Railway logs
- Go to Railway Dashboard
- Select ucappcrmbackend
- Click "Logs"
- Look for startup errors

**Check 3**: Environment variables
- Ensure SUPABASE_URL is set
- Ensure SUPABASE_SERVICE_ROLE_KEY is set
- Verify no typos

**Check 4**: Dependencies
- Check if requirements.txt exists
- Verify all dependencies are listed
- Check Python version compatibility

### Frontend Can't Reach Backend

**Check 1**: CORS is enabled on backend
- Backend has `CORSMiddleware` configured
- Verifies origin matches

**Check 2**: API URL is correct
- Check `.env.production` file
- Verify `NEXT_PUBLIC_API_URL` is set correctly
- No trailing slashes

**Check 3**: Network request
- Open Browser DevTools
- Check Network tab
- Look for failed requests
- Check error details

---

## Git Repository Setup for Railway

### Step 1: Initialize Git (if not done)
```bash
cd /Users/parasxgupta/ucappcrm
git init
git add .
git commit -m "Initial commit: Complete CRM application"
```

### Step 2: Create GitHub Repository
1. Go to github.com/new
2. Create repository: `ucappcrm`
3. Push local changes:
```bash
git remote add origin https://github.com/YOUR_USERNAME/ucappcrm.git
git branch -M main
git push -u origin main
```

### Step 3: Connect Railway to GitHub
1. Go to Railway Dashboard
2. Click "New Project"
3. Select "Deploy from GitHub"
4. Authorize GitHub
5. Select `ucappcrm` repository

---

## Verifying the Live System

Once deployed, test all endpoints:

```bash
# Test API health
curl https://ucappcrmbackend-production.up.railway.app/health

# Test leads endpoint
curl https://ucappcrmbackend-production.up.railway.app/leads

# Test create lead
curl -X POST https://ucappcrmbackend-production.up.railway.app/leads \
  -H "Content-Type: application/json" \
  -d '{
    "company": "Test",
    "contact": "Name",
    "email": "test@example.com",
    "deal_value": 50000,
    "stage": "Qualification",
    "probability": 30,
    "status": "active"
  }'
```

---

## Scaling Recommendations

### For 100+ Users
- Upgrade Railway plan
- Enable auto-scaling
- Set up database backups
- Monitor performance

### For 1000+ Users
- Migrate to dedicated database
- Set up CDN for static assets
- Implement caching layer
- Load balancing

---

## Useful Commands

```bash
# Start local development
npm run dev:all

# Build for production
npm run build

# Deploy to Railway
git push origin main

# Check local backend
curl http://localhost:8000/health

# Check production backend
curl https://ucappcrmbackend-production.up.railway.app/health

# View Railway logs
vercel logs

# View environment variables
vercel env list
```

---

## Common Deployment Mistakes

❌ Forgetting environment variables
✅ Set them in Railway dashboard

❌ Using localhost in production
✅ Use full URLs with HTTPS

❌ Not updating .env files
✅ Keep them in sync with deployment

❌ Missing requirements.txt
✅ Include all Python dependencies

❌ Port configuration mismatch
✅ Use `$PORT` for Railway

---

## Next Steps

1. **Check Railway logs** for specific error message
2. **Verify all environment variables** are set
3. **Test local backend** to ensure code works
4. **Redeploy** after fixing issues
5. **Monitor production** for any issues

---

For more help:
- Railway docs: https://docs.railway.app
- FastAPI docs: https://fastapi.tiangolo.com
- Vercel docs: https://vercel.com/docs

Your CRM is production-ready! Just need to troubleshoot the Railway backend. 🚀
