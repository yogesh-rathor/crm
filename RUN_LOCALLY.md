# 🚀 RUN YOUR CRM LOCALLY - QUICK START

Your dependencies are installed! Here's how to get everything running.

## ⚠️ IMPORTANT: Set Up Supabase First

Before running anything, you MUST:

1. **Create a Supabase Project** (see SUPABASE_SETUP.txt)
2. **Get Your Credentials** (Project URL, Anon Key, JWT Secret)
3. **Run the Database Migrations** (copy/paste SQL into Supabase)

Then come back here.

## Step 1: Update Your Environment Files

### Backend (.env)

Edit: `/Users/parasxgupta/ucappcrm/backend/.env`

Replace:
```
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_JWT_SECRET=your-jwt-secret-here
```

With your actual Supabase credentials.

### Frontend (.env.local)

Edit: `/Users/parasxgupta/ucappcrm/frontend/.env.local`

Replace:
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

With your Supabase credentials.

## Step 2: Start Backend (Terminal 1)

Open Terminal and run:

```bash
cd /Users/parasxgupta/ucappcrm/backend
python -m uvicorn main:app --reload
```

You should see:
```
Uvicorn running on http://127.0.0.1:8000
INFO:     Uvicorn server process started
```

✅ Backend is now running!

## Step 3: Start Frontend (Terminal 2)

Open a NEW Terminal and run:

```bash
cd /Users/parasxgupta/ucappcrm/frontend
npm run dev
```

You should see:
```
▲ Next.js 14.0.0
- ready started server on 0.0.0.0:3000
```

✅ Frontend is now running!

## Step 4: Open in Browser

**Go to:** http://localhost:3000

You should see your CRM landing page!

## Step 5: Test It Out

### Create Account

1. Click "Create Account"
2. Fill in:
   - Full Name: Test User
   - Email: test@example.com
   - Password: TestPass123!
   - Confirm Password: TestPass123!
3. Click "Create Account"

### Sign In

1. You'll see "Account created successfully" message
2. Click "Sign In"
3. Enter your email and password
4. Click "Sign In"

### Try the Features

Once logged in:

1. **Add a Client:**
   - Click "Clients" in left sidebar
   - Click "Add Client"
   - Fill in name, email, company
   - Click "Create Client"

2. **Add a Project:**
   - Click "Projects" in left sidebar
   - Click "Add Project"
   - Fill in project details
   - Click "Create Project"

3. **View Data:**
   - Clients page shows all clients in a table
   - Projects page shows all projects in a table
   - Edit/Delete buttons on each row

## 🛑 STOP / RESTART

To stop either service, press: `Ctrl + C`

To restart:
- Same commands as above
- Both will auto-reload on code changes

## ❌ Troubleshooting

### "Connection refused" error

Make sure:
- Backend is running (Terminal 1)
- Frontend is running (Terminal 2)
- Both show no errors

### "Invalid credentials" error

Check that:
1. SUPABASE_URL is correct in both .env files
2. SUPABASE_ANON_KEY is correct in both .env files
3. Database migrations were run in Supabase

### Port already in use

If port 8000 or 3000 is in use:

```bash
# Kill process on port 8000
lsof -i :8000 | grep -v PID | awk '{print $2}' | xargs kill -9

# Kill process on port 3000
lsof -i :3000 | grep -v PID | awk '{print $2}' | xargs kill -9
```

### Module not found errors

If you see `module not found`:

**Backend:**
```bash
cd /Users/parasxgupta/ucappcrm/backend
pip install -r requirements.txt
```

**Frontend:**
```bash
cd /Users/parasxgupta/ucappcrm/frontend
rm -rf node_modules
npm install
```

## 📝 Notes

- Backend runs on http://localhost:8000
- Frontend runs on http://localhost:3000
- API is at http://localhost:8000
- Backend auto-reloads with `--reload` flag
- Frontend auto-reloads on file changes
- Data is stored in Supabase (not local)

## ✅ What to Try

1. Create multiple clients
2. Create projects for different clients
3. Edit a client
4. Delete a project
5. Navigate between pages
6. Try the logout button
7. Create a new account
8. Each account only sees their own data!

## 🎉 You're Running!

Your CRM is now live locally!

Next steps:
- Test all features
- Try editing/deleting items
- When ready, deploy to Railway (see DEPLOYMENT.md)

## 📚 Documentation

- QUICKSTART.md - Setup instructions
- README.md - Full documentation
- DEPLOYMENT.md - Deploy to Railway
- CONFIGURATION.md - Configuration options

Happy testing! 🚀
