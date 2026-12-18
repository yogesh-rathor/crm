# Vercel Deployment Guide

Deploy your CRM frontend to Vercel and go live! This guide walks you through the process.

---

## Prerequisites

1. **GitHub Account** - Required to connect repository to Vercel
2. **Vercel Account** - Sign up at https://vercel.com
3. **Git Repository** - Your code is already in a git repository
4. **Backend URL** - Already configured: `https://ucappcrmbackend-production.up.railway.app`

---

## Step 1: Push Code to GitHub

### 1a. Create GitHub Repository

1. Go to https://github.com/new
2. Create a new repository named `ucappcrm`
3. **Do NOT** initialize with README (we have one)
4. Click **Create repository**

### 1b. Connect Local Repository to GitHub

```bash
# Add GitHub as remote
cd /Users/parasxgupta/ucappcrm
git remote add origin https://github.com/YOUR_USERNAME/ucappcrm.git
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

**Note:** If you get authentication errors:
- Use GitHub personal access token instead of password
- Or use SSH: `git remote add origin git@github.com:YOUR_USERNAME/ucappcrm.git`

---

## Step 2: Deploy to Vercel

### 2a. Connect Vercel to GitHub

1. Go to https://vercel.com
2. Click **New Project**
3. Select "Import Git Repository"
4. Authorize Vercel to access GitHub
5. Find and select the `ucappcrm` repository
6. Click **Import**

### 2b. Configure Project Settings

Vercel will auto-detect Next.js. Configure as follows:

**Project Name:** `ucappcrm` (or any name you prefer)

**Framework Preset:** Next.js ✓ (auto-detected)

**Root Directory:** `frontend` (important!)

**Build Command:** `npm run build` (auto-detected)

**Output Directory:** `.next` (auto-detected)

### 2c. Set Environment Variables

Click **Environment Variables** and add:

```
NEXT_PUBLIC_API_URL = https://ucappcrmbackend-production.up.railway.app
```

This tells the frontend where to find your backend.

### 2d. Deploy

Click **Deploy** and wait for the build to complete (usually 2-3 minutes).

You'll get a live URL like: `https://ucappcrm-xyz.vercel.app`

---

## Step 3: Verify Deployment

### 3a. Check Frontend

1. Visit your Vercel URL (e.g., https://ucappcrm-xyz.vercel.app)
2. Navigate to **Sales → Leads**
3. You should see your 4 sample leads
4. Try creating a new lead to verify backend connection

### 3b. Check Backend Connection

1. Open browser DevTools (F12)
2. Go to **Network** tab
3. Click on a lead or create a new one
4. Check that API calls go to:
   - `https://ucappcrmbackend-production.up.railway.app/leads`
   - Other endpoints should work ✓

### 3c. Verify CSV Export

1. Go to **Sales → Lead Import & Export**
2. Click **Download CSV**
3. File should download successfully

---

## Step 4: Set Up Custom Domain (Optional)

### 4a. Connect Domain to Vercel

1. In Vercel dashboard, go to **Settings → Domains**
2. Add your domain (e.g., `crm.yourcompany.com`)
3. Follow DNS configuration steps
4. Wait for DNS propagation (usually 24-48 hours)

### 4b. Update Environment for Custom Domain

Your environment variables are already set, so custom domain works immediately.

---

## Automatic Deployments

Every time you push to GitHub:

```bash
git add .
git commit -m "Update: Description of changes"
git push origin main
```

Vercel automatically:
- Detects the push
- Builds your project
- Deploys the new version
- Shows progress in dashboard

---

## Important Architecture Notes

### Frontend (Vercel - Right Now)
- Runs on Vercel's CDN globally
- Next.js optimized with caching
- Auto-scales based on traffic
- Free tier includes 100 deployments/month

### Backend (Railway - Already Live)
- Runs on `https://ucappcrmbackend-production.up.railway.app`
- Python FastAPI with mock data
- Currently using main_mock.py (in-memory storage)
- Data resets on deployment

### Data Flow
```
Browser → Vercel Frontend → Railway Backend → Mock Storage
```

---

## Environment Variables Reference

### Frontend (.env.production)
```
NEXT_PUBLIC_API_URL=https://ucappcrmbackend-production.up.railway.app
NEXT_PUBLIC_SUPABASE_URL=https://yzerqfemdmgslqbfwqph.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
```

### Backend (Railway)
See `RAILWAY_FIX.md` for backend environment configuration.

---

## Troubleshooting

### "Failed to build"
- Check that root directory is set to `frontend`
- Verify TypeScript compilation: `cd frontend && npm run build`
- Check for missing dependencies: `npm install`

### "API calls failing"
- Verify `NEXT_PUBLIC_API_URL` is set in Vercel environment
- Check backend is running: `https://ucappcrmbackend-production.up.railway.app/health`
- Check CORS headers in browser console

### "Blank page loading"
- Check DevTools console for errors
- Verify build succeeded in Vercel logs
- Clear browser cache and hard refresh (Cmd+Shift+R)

### "Data not persisting"
- Backend uses in-memory storage (resets on restart)
- For persistent data: Implement Supabase integration
- See `SUPABASE_SETUP.md` for configuration

---

## Performance Tips

### 1. Enable Analytics
In Vercel dashboard:
1. Go to **Settings → Analytics**
2. Enable Web Analytics
3. See performance metrics

### 2. Optimize Images
- Vercel automatically optimizes Next.js images
- Use `<Image>` component for automatic optimization

### 3. Monitor Deployments
- Dashboard shows build times
- Use Vercel analytics to track performance
- Check error logs for issues

---

## Next Steps

After deployment:

1. **Custom Domain** (Optional)
   - Configure your own domain
   - Add SSL certificate (automatic)

2. **Monitoring**
   - Set up error tracking (Sentry)
   - Add performance monitoring

3. **Production Backend**
   - Switch from main_mock.py to main.py
   - Configure Supabase PostgreSQL
   - Set up proper database backups

4. **Team Access**
   - Add team members in Vercel
   - Set up deployment approvals
   - Configure branch protection

---

## Quick Reference

| Item | URL |
|------|-----|
| **Frontend** | https://ucappcrm-xyz.vercel.app |
| **Backend** | https://ucappcrmbackend-production.up.railway.app |
| **GitHub** | https://github.com/YOUR_USERNAME/ucappcrm |
| **Vercel Dashboard** | https://vercel.com/dashboard |

---

## Support

- **Vercel Docs:** https://vercel.com/docs
- **Next.js Docs:** https://nextjs.org/docs
- **Railway Docs:** https://docs.railway.app
- **GitHub:** https://docs.github.com

---

## Checklist

- ✅ Code pushed to GitHub
- ✅ Vercel project created
- ✅ Root directory set to `frontend`
- ✅ Environment variables configured
- ✅ Deployment successful
- ✅ Frontend loads at Vercel URL
- ✅ Backend connection working
- ✅ Sample leads visible
- ✅ Create lead form working
- ✅ CSV export working

🚀 **Your CRM is now LIVE!**
