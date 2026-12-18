# Go Live on Vercel - Quick Start (5 minutes)

Your CRM is ready to deploy! Follow these 3 simple steps to go live.

---

## Step 1: Create GitHub Repository (2 minutes)

1. Go to https://github.com/new
2. Create repository named `ucappcrm`
3. Run these commands:

```bash
cd /Users/parasxgupta/ucappcrm
git remote add origin https://github.com/YOUR_USERNAME/ucappcrm.git
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

---

## Step 2: Deploy to Vercel (2 minutes)

1. Go to https://vercel.com and sign in
2. Click **+ New Project**
3. Click **Import Git Repository**
4. Find and select `ucappcrm`
5. **Important:** Set Root Directory to `frontend`
6. Click **Deploy**

**Wait 2-3 minutes for build to complete...**

---

## Step 3: Add Environment Variables (1 minute)

After deployment starts:

1. In Vercel dashboard, go to **Settings → Environment Variables**
2. Add this variable:
   - **Name:** `NEXT_PUBLIC_API_URL`
   - **Value:** `https://ucappcrmbackend-production.up.railway.app`
3. Click **Save**
4. Click **Redeploy** to apply changes

---

## Done! You're Live 🚀

Your CRM is now accessible at: `https://ucappcrm-xyz.vercel.app`

(The exact URL will be shown in Vercel dashboard)

---

## What Just Happened

- **Frontend:** Deployed to Vercel CDN (global distribution)
- **Backend:** Already running on Railway at `https://ucappcrmbackend-production.up.railway.app`
- **Database:** Using mock in-memory storage (sample leads)
- **Environment:** Production ready

---

## Verify It's Working

1. Open your Vercel URL
2. Click **Sales → Leads**
3. You should see 4 sample leads
4. Try creating a new lead to test the connection

---

## Automatic Updates

Every time you push to GitHub, Vercel automatically rebuilds and deploys:

```bash
git add .
git commit -m "Your changes"
git push origin main
```

---

## Next Steps

After going live:

1. **Share the URL** with your team
2. **Add your domain** (optional) - See VERCEL_DEPLOYMENT.md
3. **Monitor performance** - Vercel analytics dashboard
4. **Configure persistent database** - Switch to Supabase when ready

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Build fails | Check root directory is set to `frontend` in Vercel settings |
| Blank page | Hard refresh (Cmd+Shift+R) or clear cache |
| API errors | Verify `NEXT_PUBLIC_API_URL` environment variable is set |
| Data missing | Backend uses mock data (resets on restart) |

---

## Your Current Status

- ✅ GitHub repository ready
- ✅ Code committed and pushed
- ✅ Backend running on Railway
- ✅ Ready for Vercel deployment
- 🔜 Frontend going live on Vercel

**Next action: Go to Step 1 and create your GitHub repository!**
