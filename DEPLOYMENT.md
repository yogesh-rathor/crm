# Deployment Guide

This guide will help you deploy the CRM to Railway.

## Prerequisites

- GitHub account with this repository pushed
- Railway account (https://railway.app)
- Supabase account with a project created
- Domain names (optional, for custom domains)

## Step 1: Prepare Supabase

1. Go to https://supabase.com and create a new project
2. Wait for the project to be created
3. Copy your project credentials:
   - **Project URL**: Settings → API → URL
   - **Anon Key**: Settings → API → Anon Public Key
   - **JWT Secret**: Settings → API → JWT Secret

4. Set up the database schema:
   - Go to SQL Editor
   - Create a new query
   - Paste the contents of `backend/migrations/001_initial_schema.sql`
   - Run the query

## Step 2: Deploy Backend to Railway

1. Go to https://railway.app and log in
2. Create a new project
3. Click "New" → "GitHub Repo" to add your repository
4. Select the branch to deploy
5. Wait for the initial deployment (may take a few minutes)
6. In Railway dashboard:
   - Click on the backend service
   - Go to "Variables"
   - Add the following environment variables:
     ```
     SUPABASE_URL=your-supabase-url
     SUPABASE_ANON_KEY=your-anon-key
     SUPABASE_JWT_SECRET=your-jwt-secret
     FRONTEND_URL=will-update-after-frontend-deployment
     ENVIRONMENT=production
     ```
7. Go to "Domains" and note your backend URL (e.g., `https://backend-prod.railway.app`)

## Step 3: Deploy Frontend to Railway

1. In the same Railway project:
   - Click "New" → "GitHub Repo"
   - Select your repository again
   - Make sure it deploys the frontend folder

2. Configure frontend variables:
   - Go to "Variables" for the frontend service
   - Add the following:
     ```
     NEXT_PUBLIC_API_URL=your-backend-url-from-step-2
     NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
     ```
3. Go to "Domains" and note your frontend URL

## Step 4: Update Backend Frontend URL

1. Go back to the backend service variables
2. Update `FRONTEND_URL` with your frontend URL from Step 3
3. Railway will automatically redeploy

## Step 5: Configure Custom Domains (Optional)

For both backend and frontend:

1. Click on the service in Railway
2. Go to "Domains"
3. Click "Add Custom Domain"
4. Enter your domain name
5. Follow the DNS configuration instructions
6. Wait for DNS to propagate (can take up to 24 hours)

## Step 6: Verify Deployment

1. Visit your frontend URL
2. Create an account
3. Try adding a client
4. Try adding a project
5. Verify that data persists after refresh

## Troubleshooting

### Backend not starting

Check the Railway logs:
1. Click on backend service
2. Click "Logs"
3. Look for error messages
4. Ensure all required environment variables are set

**Common issues:**
- Missing Supabase credentials
- Database migrations not run
- Port conflicts (Railway should handle this automatically)

### Frontend not connecting to backend

1. Check that `NEXT_PUBLIC_API_URL` is set correctly in frontend variables
2. Verify backend is running and healthy
3. Check browser console for CORS errors
4. Ensure FRONTEND_URL is set in backend variables

### Database errors

1. Verify that migrations were run in Supabase
2. Check Supabase project is active
3. Verify SUPABASE_ANON_KEY and SUPABASE_URL are correct
4. Check Row-Level Security policies in Supabase

### Authentication not working

1. Ensure SUPABASE_JWT_SECRET matches your Supabase project
2. Check that auth table exists in Supabase
3. Verify auth policies are enabled in Supabase

## Monitoring

### View Logs

**Backend logs:**
1. Click on backend service
2. Click "Logs"
3. Filter for specific time ranges or errors

**Frontend logs:**
1. Click on frontend service
2. Click "Logs"
3. Look for build errors or runtime issues

### Health Checks

Railway automatically monitors both services:
- If a service crashes, it will attempt to restart
- Check "Deployments" tab for deployment history

### CPU and Memory Usage

Monitor resource usage in the Railway dashboard:
1. Click on a service
2. Click "Metrics"
3. View CPU, memory, and network usage
4. Adjust replica count if needed for scaling

## Scaling

### Increase Replicas

For better uptime and performance:

1. Click on a service
2. Click "Deployment"
3. Increase "Number of Replicas"
4. Railway will automatically load-balance traffic

### Database Scaling

If your Supabase database is getting full:

1. Go to Supabase project settings
2. Check storage usage
3. Consider upgrading your plan

## CI/CD Pipeline

Railway automatically:
- Deploys on push to your branch
- Runs build commands defined in railway.json
- Restarts services if they crash
- Maintains SSL certificates for HTTPS

## Rollback

If something goes wrong:

1. Go to Railway dashboard
2. Click on the service
3. Click "Deployments"
4. Click the deployment before the bad one
5. Click "Redeploy"

## Security Checklist

- [ ] Environment variables are set correctly
- [ ] Supabase JWT secret is strong and unique
- [ ] Row-Level Security is enabled in Supabase
- [ ] Frontend URL is whitelisted in CORS
- [ ] API rate limiting is configured (if needed)
- [ ] Database backups are enabled in Supabase
- [ ] SSL/TLS certificates are valid

## Performance Optimization

### Frontend

1. Enable caching headers in Railway
2. Use CDN for static assets
3. Optimize images and bundle size

### Backend

1. Add request rate limiting
2. Enable caching for frequently accessed data
3. Optimize database queries
4. Use connection pooling

## Support

- Railway Docs: https://docs.railway.app
- Supabase Docs: https://supabase.com/docs
- FastAPI Docs: https://fastapi.tiangolo.com
- Next.js Docs: https://nextjs.org/docs
