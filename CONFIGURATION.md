# Configuration Guide

Complete reference for all configuration files and environment variables.

## Environment Variables

### Backend (.env)

```env
# Supabase Configuration - REQUIRED
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Frontend Configuration
FRONTEND_URL=http://localhost:3000

# Environment
ENVIRONMENT=development  # development or production
```

**How to get Supabase credentials:**
1. Go to https://supabase.com and create/select a project
2. Click Settings → API
3. Find and copy the values

### Frontend (.env.local)

```env
# API Configuration - REQUIRED
NEXT_PUBLIC_API_URL=http://localhost:8000

# Supabase Configuration - REQUIRED
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Note:** These are public (NEXT_PUBLIC_) variables that are safe to expose in the browser.

## Configuration Files

### railway.json (Root)

Main Railway configuration for the entire project.

```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "numReplicas": 1,
    "startCommand": "npm run start",
    "restartPolicyMaxRetries": 10,
    "restartPolicyWindowMs": 60000
  }
}
```

### backend/railway.json

Backend-specific Railway configuration.

```json
{
  "build": {
    "builder": "DOCKERFILE",
    "dockerfile": "Dockerfile"
  },
  "deploy": {
    "numReplicas": 1,
    "startCommand": "uvicorn main:app --host 0.0.0.0 --port 8000"
  },
  "variables": {
    "SUPABASE_URL": { "description": "Supabase project URL" },
    "SUPABASE_ANON_KEY": { "description": "Supabase anonymous key" },
    "SUPABASE_SERVICE_ROLE_KEY": { "description": "Supabase service role key" }
  }
}
```

### frontend/railway.json

Frontend-specific Railway configuration.

```json
{
  "build": {
    "builder": "DOCKERFILE",
    "dockerfile": "Dockerfile"
  },
  "deploy": {
    "numReplicas": 1,
    "startCommand": "npm start"
  },
  "variables": {
    "NEXT_PUBLIC_API_URL": { "description": "Backend API URL" }
  }
}
```

### backend/Dockerfile

Python application containerization for backend.

**Key points:**
- Uses Python 3.11 slim image (smaller size)
- Installs dependencies from requirements.txt
- Runs on port 8000
- Automatically managed by Railway

### frontend/Dockerfile

Node.js application containerization for frontend.

**Key points:**
- Multi-stage build (builder → production)
- Runs Next.js app on port 3000
- Optimizes for production size
- Automatically managed by Railway

### tsconfig.json (Frontend)

TypeScript configuration for type safety.

**Important settings:**
```json
{
  "strict": true,              // Enable strict type checking
  "moduleResolution": "bundler",
  "paths": {
    "@/*": ["./*"]             // Import aliases
  }
}
```

### tailwind.config.js (Frontend)

Tailwind CSS configuration for styling.

```javascript
{
  "content": [
    "./app/**/*.{js,ts,jsx,tsx}",  // Scan these files
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}"
  ]
}
```

**Customization:**
Add custom colors, fonts, or spacing:
```javascript
theme: {
  extend: {
    colors: {
      primary: '#3B82F6',
      secondary: '#10B981',
    }
  }
}
```

### next.config.js (Frontend)

Next.js configuration.

```javascript
{
  reactStrictMode: true,  // Extra development checks
  swcMinify: true,       // Use SWC for minification
  env: {
    // Environment variables accessible in browser
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  }
}
```

### package.json (Frontend & Backend)

**Frontend package.json:**
```json
{
  "scripts": {
    "dev": "next dev",           // Development server
    "build": "next build",        // Production build
    "start": "next start",        // Start production server
    "lint": "next lint"          // Run ESLint
  },
  "dependencies": {
    "react": "^18.2.0",
    "next": "^14.0.0",
    "axios": "^1.6.0"
  }
}
```

**Backend requirements.txt:**
```
fastapi==0.104.1
uvicorn[standard]==0.24.0
pydantic==2.5.0
supabase==2.3.5
python-dotenv==1.0.0
```

## Database Configuration

### Supabase Schema

Located in `backend/migrations/001_initial_schema.sql`

**Tables:**
1. **clients** - Stores client information
   - Linked to auth.users (Row-Level Security)
   - Indexed on user_id, email, status

2. **projects** - Stores project information
   - Foreign key to clients table
   - Linked to auth.users (Row-Level Security)
   - Indexed on user_id, client_id, status

**Row-Level Security Policies:**
- Users can only view/edit/delete their own records
- Enforced at the database level for security

## Docker Configuration

### docker-compose.yml

Local development with Docker Compose.

**Services:**
- **backend**: FastAPI server on port 8000
- **frontend**: Next.js server on port 3000

**Environment management:**
```yaml
environment:
  - SUPABASE_URL=${SUPABASE_URL}
  - SUPABASE_ANON_KEY=${SUPABASE_ANON_KEY}
```

**Running:**
```bash
docker-compose up
# Access at http://localhost:3000
```

## CORS Configuration

Backend allows requests from:
- `http://localhost:3000` (local development)
- `http://localhost:8000` (local testing)
- `${FRONTEND_URL}` (from environment variable)

**To add allowed origin:**
Edit `backend/main.py`:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://your-domain.com"  # Add here
    ]
)
```

## Security Configuration

### Supabase Auth Token Verification

The backend verifies Supabase access tokens with `supabase.auth.get_user(token)`, so both legacy HS256 tokens and newer ECC signing keys are supported without configuring a JWT signing secret.

**How it works:**
1. User signs up/in with Supabase
2. Supabase returns JWT token
3. Frontend stores token in localStorage
4. Frontend sends token in `Authorization: Bearer {token}` header
5. Backend verifies the token directly with Supabase Auth

### HTTPS/SSL

- **Railway**: Automatically provides HTTPS
- **Custom domains**: Railway manages SSL certificates
- **Local development**: Uses HTTP (fine for local)

### Database Security

- **Row-Level Security**: Enabled for all tables
- **Auth policies**: Restrict access to user's own records
- **Supabase auth**: Handles password security

## Performance Configuration

### Frontend Optimization

**Next.js built-in:**
- Automatic code splitting
- Image optimization
- Static generation where possible

**Tailwind CSS:**
- Production build purges unused CSS
- Configured in `content` array

### Backend Optimization

**FastAPI features:**
- Automatic async/await handling
- Built-in validation
- Efficient JSON serialization

**Supabase:**
- Database indexing on common queries
- Connection pooling (built-in)

## Monitoring Configuration

### Railway Metrics

Available in Railway dashboard:
- CPU usage
- Memory usage
- Network I/O
- Request rates
- Error rates

### Health Checks

Configured in railway.json:

**Backend:**
```json
"healthchecks": {
  "liveness": {
    "path": "/health",
    "initialDelaySeconds": 10,
    "periodSeconds": 30
  }
}
```

**Frontend:**
```json
"healthchecks": {
  "liveness": {
    "path": "/",
    "initialDelaySeconds": 30,
    "periodSeconds": 30
  }
}
```

## Troubleshooting Configuration

### Backend not starting

**Check:**
1. All environment variables are set
2. Supabase credentials are correct
3. No port conflicts (8000)

**Debug:**
```bash
python -m uvicorn main:app --reload --log-level debug
```

### Frontend not building

**Check:**
1. Node version is 18+
2. All dependencies installed: `npm install`
3. Environment variables in `.env.local`

**Debug:**
```bash
npm run build -- --debug
```

### Database connection issues

**Check:**
1. Supabase project is active
2. URL and key are correct
3. Database has completed initialization

**Test:**
Use Supabase Query Editor to verify connection

## Configuration Checklist

**Before local development:**
- [ ] `.env` file created with Supabase credentials
- [ ] `.env.local` file created with API and Supabase URLs
- [ ] Database migrations run in Supabase
- [ ] Python dependencies installed
- [ ] Node dependencies installed

**Before deployment:**
- [ ] All environment variables documented
- [ ] Railway account created
- [ ] GitHub repository pushed
- [ ] Supabase service role key is configured securely
- [ ] Frontend URL updated in backend config

**Before production:**
- [ ] Custom domains configured
- [ ] CORS origins whitelisted
- [ ] Database backups enabled
- [ ] Monitoring set up
- [ ] Error logging configured
