# Client Management CRM

A comprehensive client management system for app development agencies built with FastAPI, Next.js, and Supabase.

## Features

- **Client Management**: Create, read, update, and delete clients
- **Project Tracking**: Manage projects associated with clients
- **Authentication**: Secure user authentication with Supabase
- **Real-time Data**: Supabase integration for real-time database updates
- **Responsive UI**: Modern, mobile-friendly interface with Tailwind CSS
- **Row-Level Security**: Database-level security policies

## Tech Stack

### Backend
- **FastAPI**: Modern Python web framework
- **Supabase**: PostgreSQL database with authentication
- **Uvicorn**: ASGI server
- **Pydantic**: Data validation

### Frontend
- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe JavaScript
- **Tailwind CSS**: Utility-first CSS framework
- **Axios**: HTTP client
- **Zustand**: State management

### Deployment
- **Railway**: Cloud deployment platform

## Project Structure

```
ucappcrm/
├── backend/
│   ├── main.py                 # FastAPI application
│   ├── requirements.txt         # Python dependencies
│   ├── Dockerfile              # Docker configuration for backend
│   ├── railway.json            # Railway deployment config
│   ├── migrations/
│   │   └── 001_initial_schema.sql  # Database schema
│   └── .env.example            # Environment variables template
├── frontend/
│   ├── app/                    # Next.js app directory
│   │   ├── layout.tsx          # Root layout
│   │   ├── page.tsx            # Home page
│   │   ├── auth/               # Authentication pages
│   │   └── dashboard/          # Dashboard and CRM pages
│   ├── package.json            # Node dependencies
│   ├── Dockerfile              # Docker configuration for frontend
│   ├── railway.json            # Railway deployment config
│   ├── tsconfig.json           # TypeScript configuration
│   ├── tailwind.config.js      # Tailwind configuration
│   └── .env.example            # Environment variables template
├── railway.json                # Root Railway configuration
└── README.md                   # This file
```

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm/yarn
- Python 3.11+
- Supabase account
- Railway account (for deployment)

### Environment Setup

1. **Backend Setup**

```bash
cd backend
cp .env.example .env
# Edit .env with your Supabase credentials
pip install -r requirements.txt
```

2. **Frontend Setup**

```bash
cd frontend
cp .env.example .env.local
# Edit .env.local with your backend URL and Supabase credentials
npm install
```

### Supabase Configuration

1. Create a new Supabase project
2. Get your project URL and anonymous key from the project settings
3. Create the database schema by running the migration:
   - Go to SQL Editor in Supabase
   - Create a new query and paste the contents of `backend/migrations/001_initial_schema.sql`
   - Execute the query

### Running Locally

**Backend:**

```bash
cd backend
python -m uvicorn main:app --reload
# Server runs on http://localhost:8000
```

**Frontend:**

```bash
cd frontend
npm run dev
# App runs on http://localhost:3000
```

## Deployment to Railway

### Prerequisites

- Railway account with a new project created
- GitHub repository with this code

### Deployment Steps

1. **Connect Repository**
   - Connect your GitHub repository to Railway

2. **Create Services**
   - Add a new service for the backend
   - Add a new service for the frontend

3. **Configure Environment Variables**

   For backend:
   ```
   SUPABASE_URL=your-supabase-url
   SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   FRONTEND_URL=your-frontend-url
   ```

   For frontend:
   ```
   NEXT_PUBLIC_API_URL=your-backend-url
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

4. **Deploy**
   - Railway will automatically build and deploy both services
   - Configure custom domains for both services

## API Endpoints

### Authentication

- `POST /auth/signup` - Create new user
- `POST /auth/login` - User login
- `POST /auth/logout` - User logout

### Clients

- `GET /clients` - List all clients
- `GET /clients/{client_id}` - Get client details
- `POST /clients` - Create new client
- `PUT /clients/{client_id}` - Update client
- `DELETE /clients/{client_id}` - Delete client

### Projects

- `GET /projects` - List all projects
- `GET /projects/{project_id}` - Get project details
- `POST /projects` - Create new project
- `PUT /projects/{project_id}` - Update project
- `DELETE /projects/{project_id}` - Delete project
- `GET /clients/{client_id}/projects` - Get projects by client

## Database Schema

### Clients Table

```sql
id (UUID) - Primary key
name (VARCHAR) - Client name
email (VARCHAR) - Email address
phone (VARCHAR) - Phone number
company (VARCHAR) - Company name
status (VARCHAR) - Client status (active, inactive, prospect)
notes (TEXT) - Additional notes
created_at (TIMESTAMP) - Creation timestamp
updated_at (TIMESTAMP) - Update timestamp
user_id (UUID) - Owner user ID
```

### Projects Table

```sql
id (UUID) - Primary key
name (VARCHAR) - Project name
client_id (UUID) - Associated client
status (VARCHAR) - Project status (planning, in_progress, completed, on_hold)
description (TEXT) - Project description
budget (DECIMAL) - Project budget
start_date (TIMESTAMP) - Project start date
end_date (TIMESTAMP) - Project end date
created_at (TIMESTAMP) - Creation timestamp
updated_at (TIMESTAMP) - Update timestamp
user_id (UUID) - Owner user ID
```

## Security

- **Row-Level Security (RLS)**: All users can only access their own data
- **JWT Authentication**: Secure token-based authentication
- **Environment Variables**: Sensitive data stored in environment variables
- **CORS**: Frontend URL whitelisted for cross-origin requests

## Development

### Adding New Features

1. **Backend**: Add endpoints to `backend/main.py`
2. **Frontend**: Add pages to `frontend/app/`
3. **Database**: Update migrations if schema changes are needed

### Running Tests

```bash
# Backend tests
cd backend
pytest

# Frontend tests
cd frontend
npm test
```

## Troubleshooting

### Backend Issues

- **Port already in use**: Change port in `main.py` or kill process using port 8000
- **Supabase connection error**: Verify SUPABASE_URL and SUPABASE_ANON_KEY
- **CORS errors**: Check FRONTEND_URL environment variable

### Frontend Issues

- **API not connecting**: Verify NEXT_PUBLIC_API_URL is correct
- **Authentication failing**: Check Supabase credentials in .env.local
- **Build errors**: Delete `.next` folder and rebuild with `npm run build`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License - feel free to use this project for your agency

## Support

For issues or questions:
- Check the README and troubleshooting section
- Review Railway documentation: https://docs.railway.app
- Review Supabase documentation: https://supabase.com/docs
- Review Next.js documentation: https://nextjs.org/docs
- Review FastAPI documentation: https://fastapi.tiangolo.com
