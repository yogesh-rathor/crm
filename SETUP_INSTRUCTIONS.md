# Local Setup Instructions - Step by Step

## Step 1: Create Supabase Project (5 minutes)

1. Go to https://supabase.com
2. Click "Sign Up" (or log in if you have an account)
3. Create a new project:
   - Organization: Create new or select existing
   - Project name: "app-dev-crm" (or anything)
   - Database password: Create a strong password
   - Region: Select closest to you
4. Wait for the project to initialize (2-3 minutes)

## Step 2: Get Supabase Credentials

Once your project is created:

1. Go to **Settings** → **API** (left sidebar)
2. Find and copy these values:
   - **Project URL** (looks like: `https://xxxxxxxxxxxx.supabase.co`)
   - **Anon Public Key** (long string starting with `eyJ...`)
   - **JWT Secret** (find in same page, scroll down if needed)

3. Save these values - you'll need them in the next step

## Step 3: Run Database Migrations

1. In your Supabase project, go to **SQL Editor** (left sidebar)
2. Click **"New Query"**
3. Copy the entire contents of:
   `/Users/parasxgupta/ucappcrm/backend/migrations/001_initial_schema.sql`
4. Paste it into the SQL Editor
5. Click **"Run"** button
6. Wait for it to complete (should see "success" message)

## Step 4: Configure Backend Environment

1. Open `/Users/parasxgupta/ucappcrm/backend/.env.example`
2. Copy the contents
3. Create a new file `/Users/parasxgupta/ucappcrm/backend/.env`
4. Paste the contents
5. Replace the placeholder values with your Supabase credentials:

```
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_JWT_SECRET=your-jwt-secret-here
FRONTEND_URL=http://localhost:3000
```

## Step 5: Configure Frontend Environment

1. Open `/Users/parasxgupta/ucappcrm/frontend/.env.example`
2. Copy the contents
3. Create a new file `/Users/parasxgupta/ucappcrm/frontend/.env.local`
4. Paste the contents
5. Replace the placeholder values with your Supabase credentials:

```
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Step 6: Install Backend Dependencies

Open Terminal and run:

```bash
cd /Users/parasxgupta/ucappcrm/backend
pip install -r requirements.txt
```

This will install Python dependencies (should take 1-2 minutes)

## Step 7: Install Frontend Dependencies

Open a NEW Terminal and run:

```bash
cd /Users/parasxgupta/ucappcrm/frontend
npm install
```

This will install Node.js dependencies (should take 2-3 minutes)

## Step 8: Start the Backend

In your first Terminal, run:

```bash
cd /Users/parasxgupta/ucappcrm/backend
python -m uvicorn main:app --reload
```

You should see output like:
```
Uvicorn running on http://127.0.0.1:8000
```

✅ Backend is now running on http://localhost:8000

## Step 9: Start the Frontend

In your second Terminal, run:

```bash
cd /Users/parasxgupta/ucappcrm/frontend
npm run dev
```

You should see output like:
```
> next dev
▲ Next.js 14.0.0
- ready started server on 0.0.0.0:3000
```

✅ Frontend is now running on http://localhost:3000

## Step 10: Access Your CRM

1. Open your browser
2. Go to: **http://localhost:3000**
3. You should see the landing page with your CRM!

## Step 11: Test the Application

1. Click "Create Account"
2. Enter:
   - Email: test@example.com (or any email)
   - Name: Test User
   - Password: TestPassword123!
3. Click "Create Account"
4. You'll be redirected to login
5. Click "Sign In"
6. Enter your email and password
7. You should see the Dashboard!
8. Try:
   - Click "Add Client" to create a client
   - Click "Add Project" to create a project
   - View them in the lists

## Troubleshooting

### "Port 8000 already in use"
```bash
# Find and kill the process
lsof -i :8000 | grep LISTEN | awk '{print $2}' | xargs kill -9
```

### "Port 3000 already in use"
```bash
# Find and kill the process
lsof -i :3000 | grep LISTEN | awk '{print $2}' | xargs kill -9
```

### "Connection refused" when trying to sign up
Make sure:
1. Backend is running (Terminal 1 showing `Uvicorn running...`)
2. SUPABASE_URL and SUPABASE_ANON_KEY are correct
3. Database migrations were run in Supabase

### "Invalid credentials" error
Check that your Supabase credentials are correct:
1. Go to Supabase → Settings → API
2. Copy and verify the values again
3. Update both `.env` files

### "npm: command not found"
You need to install Node.js from https://nodejs.org (LTS version)

### "pip: command not found"
You need to install Python from https://python.org (3.11+ recommended)

## Keep Running

The backend and frontend will continue running as long as the Terminal windows are open.

To stop either one:
- Press `Ctrl + C` in the Terminal

## Next Steps

Once it's working:
1. Test creating clients and projects
2. Try the edit and delete functions
3. When ready, see DEPLOYMENT.md to deploy to Railway

Enjoy your CRM! 🚀
