from pathlib import Path
from dotenv import load_dotenv

env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path, override=True)


from fastapi import FastAPI, Depends, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List, Dict, Any, Literal
import os
import sys
import traceback
from dotenv import load_dotenv
from supabase import create_client, Client
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

# Load environment variables
load_dotenv()

security = HTTPBearer()
USER_ROLES = {"owner", "sales", "developer", "pending"}

# Initialize FastAPI app
app = FastAPI(
    title="CRM API",
    description="Client Management CRM for App Development Agency with Supabase"
)

@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    print("Unhandled application error:", repr(exc), file=sys.stdout)
    traceback.print_exception(type(exc), exc, exc.__traceback__, file=sys.stdout)
    return JSONResponse(status_code=500, content={"detail": str(exc)})

frontend_origin = os.getenv("FRONTEND_URL")
allowed_origins = ["http://localhost:3000", "http://localhost:8000"]
if frontend_origin and frontend_origin != "*" and frontend_origin not in allowed_origins:
    allowed_origins.append(frontend_origin)

# Supabase initialization - Using Service Role Key
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
    raise ValueError("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env")

# Initialize with service role key for full database access
try:
    supabase: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
except Exception as e:
    traceback.print_exception(type(e), e, e.__traceback__, file=sys.stdout)
    raise

# Pydantic models
class ClientBase(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    company: Optional[str] = None
    status: str = "active"  # active, inactive, prospect
    notes: Optional[str] = None

class ClientCreate(ClientBase):
    pass

class Client(ClientBase):
    id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ProjectBase(BaseModel):
    name: str
    client_id: str
    status: str = "planning"  # planning, in_progress, completed, on_hold
    description: Optional[str] = None
    budget: Optional[float] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None

class ProjectCreate(ProjectBase):
    pass

class Project(ProjectBase):
    id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class UserBase(BaseModel):
    email: EmailStr
    name: str

class UserCreate(UserBase):
    password: str

class UserRoleUpdate(BaseModel):
    role: Literal["owner", "sales", "developer", "pending"]

class User(UserBase):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True


def _get_value(value: Any, key: str, default: Any = None) -> Any:
    if isinstance(value, dict):
        return value.get(key, default)
    return getattr(value, key, default)


# Resolve the Supabase identity and its database-backed workspace role.
async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    token = credentials.credentials
    try:
        response = supabase.auth.get_user(token)
        user = _get_value(response, "user", response)
        if user is None:
            raise ValueError("Supabase Auth returned no user")
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
        )

    user_id = _get_value(user, "id")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
        )

    try:
        profile_result = (
            supabase.table("users")
            .select("id, email, full_name, role")
            .eq("id", user_id)
            .maybe_single()
            .execute()
        )
        profile = _get_value(profile_result, "data") or {}
    except Exception as e:
        print("AUTH/ME ERROR:", repr(e))
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to load user profile",
        ) from e

    database_role = _get_value(profile, "role")
    role = database_role if database_role in USER_ROLES else "pending"
    user_metadata = _get_value(user, "user_metadata") or {}
    if not isinstance(user_metadata, dict):
        user_metadata = {}
    return {
        "id": user_id,
        "sub": user_id,
        "email": _get_value(user, "email") or _get_value(profile, "email"),
        "name": _get_value(profile, "full_name") or user_metadata.get("full_name") or user_metadata.get("name") or "",
        "role": role,
        "user_metadata": user_metadata if isinstance(user_metadata, dict) else {},
    }

def require_roles(*allowed_roles: str):
    async def role_guard(user_data: dict = Depends(get_current_user)) -> dict:
        role = user_data.get("role", "pending")
        if role not in allowed_roles:
            raise HTTPException(status_code=403, detail="You do not have access to this resource")
        return user_data
    return role_guard

def get_user_id(user_data: dict) -> str:
    user_id = user_data.get("id") or user_data.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    return user_id

def owned_records(table: str, user_data: dict) -> List[dict]:
    query = supabase.table(table).select("*")
    if user_data.get("role") not in {"owner", "sales"}:
        query = query.eq("user_id", get_user_id(user_data))
    return query.execute().data or []

def scope_to_user(query: Any, user_data: dict) -> Any:
    if user_data.get("role") not in {"owner", "sales"}:
        return query.eq("user_id", get_user_id(user_data))
    return query

def assigned_project_ids(user_data: dict) -> List[str]:
    email = user_data.get("email")
    if not email:
        return []
    developers = supabase.table("developers").select("id").ilike("email", email).execute().data or []
    developer_ids = [developer["id"] for developer in developers]
    if not developer_ids:
        return []
    assignments = supabase.table("assignments").select("project_id").in_("developer_id", developer_ids).execute().data or []
    return list({assignment["project_id"] for assignment in assignments if assignment.get("project_id")})



# Health check
@app.get("/health")
async def health_check():
    return {"status": "healthy"}

# Auth endpoints
@app.post("/auth/signup", response_model=dict)
async def signup(user: UserCreate):
    try:
        response = supabase.auth.sign_up({
            "email": user.email,
            "password": user.password,
            "options": {
                "data": {
                    "name": user.name
                }
            }
        })
        return {"message": "Signup successful", "user": response}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/auth/login", response_model=dict)
async def login(email: str, password: str):
    try:
        response = supabase.auth.sign_in_with_password({
            "email": email,
            "password": password
        })
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    try:
        user = _get_value(response, "user")
        session = _get_value(response, "session")
        if user is None or session is None:
            raise HTTPException(status_code=401, detail="Invalid credentials")

        user_id = _get_value(user, "id")
        if not user_id:
            raise ValueError("Supabase Auth response did not include a user ID")
        user_id = str(user_id)

        profile_result = (
            supabase.table("users")
            .select("id, email, full_name, role")
            .eq("id", user_id)
            .maybe_single()
            .execute()
        )
        profile = _get_value(profile_result, "data") or {}
        database_role = _get_value(profile, "role")
        user_metadata = _get_value(user, "user_metadata") or {}
        if not isinstance(user_metadata, dict):
            user_metadata = {}
        role = database_role if isinstance(database_role, str) and database_role in USER_ROLES else "pending"
        access_token = _get_value(session, "access_token")
        if access_token is None:
            raise ValueError("Supabase Auth response did not include an access token")
        refresh_token = _get_value(session, "refresh_token")
        email = _get_value(user, "email") or _get_value(profile, "email") or ""
        name = _get_value(profile, "full_name") or user_metadata.get("name") or ""

        return {
            "access_token": str(access_token),
            "refresh_token": str(refresh_token) if refresh_token is not None else None,
            "token_type": "bearer",
            "user": {
                "id": user_id,
                "email": str(email),
                "name": str(name),
                "role": role,
            },
        }
    except HTTPException:
        raise
    except Exception as e:
        traceback.print_exception(type(e), e, e.__traceback__, file=sys.stdout)
        raise HTTPException(status_code=500, detail=str(e)) from e

@app.post("/auth/logout")
async def logout(token: HTTPAuthorizationCredentials = Depends(security)):
    try:
        supabase.auth.sign_out()
        return {"message": "Logged out successfully"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/auth/me", response_model=dict)
async def current_user(user_data: dict = Depends(get_current_user)):
    return {
        "id": get_user_id(user_data),
        "email": user_data.get("email") or "",
        "name": user_data.get("name") or "",
        "role": user_data.get("role", "pending"),
    }

@app.get("/users", response_model=List[dict])
async def list_users(user_data: dict = Depends(require_roles("owner"))):
    try:
        result = (
            supabase.table("users")
            .select("id, email, full_name, role, created_at")
            .order("created_at")
            .execute()
        )
        return result.data or []
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.put("/users/{user_id}/role", response_model=dict)
async def update_user_role(
    user_id: str,
    role_update: UserRoleUpdate,
    user_data: dict = Depends(require_roles("owner")),
):
    if user_id == get_user_id(user_data) and role_update.role != "owner":
        raise HTTPException(status_code=400, detail="You cannot demote your own owner role")
    try:
        result = (
            supabase.table("users")
            .update({"role": role_update.role, "updated_at": datetime.utcnow().isoformat()})
            .eq("id", user_id)
            .execute()
        )
        if not result.data:
            raise HTTPException(status_code=404, detail="User not found")
        return result.data[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# Client endpoints
@app.get("/clients", response_model=List[dict])
async def get_clients(user_data: dict = Depends(require_roles("owner", "sales"))):
    try:
        response = scope_to_user(supabase.table("clients").select("*"), user_data).execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/clients/{client_id}", response_model=dict)
async def get_client(client_id: str, user_data: dict = Depends(require_roles("owner", "sales"))):
    try:
        response = scope_to_user(
            supabase.table("clients").select("*").eq("id", client_id),
            user_data,
        ).single().execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=404, detail="Client not found")

@app.post("/clients", response_model=dict)
async def create_client(client: ClientCreate, user_data: dict = Depends(require_roles("owner", "sales"))):
    try:
        response = supabase.table("clients").insert({
            "user_id": get_user_id(user_data),
            "name": client.name,
            "email": client.email,
            "phone": client.phone,
            "company": client.company,
            "status": "lead" if client.status == "prospect" else client.status,
            "notes": client.notes,
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat(),
        }).execute()
        return response.data[0]
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.put("/clients/{client_id}", response_model=dict)
async def update_client(client_id: str, client: ClientCreate, user_data: dict = Depends(require_roles("owner", "sales"))):
    try:
        response = supabase.table("clients").update({
            "name": client.name,
            "email": client.email,
            "phone": client.phone,
            "company": client.company,
            "status": "lead" if client.status == "prospect" else client.status,
            "notes": client.notes,
            "updated_at": datetime.utcnow().isoformat(),
        })
        response = scope_to_user(response.eq("id", client_id), user_data).execute()
        return response.data[0]
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.delete("/clients/{client_id}")
async def delete_client(client_id: str, user_data: dict = Depends(require_roles("owner", "sales"))):
    try:
        query = supabase.table("clients").delete().eq("id", client_id)
        scope_to_user(query, user_data).execute()
        return {"message": "Client deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# Project endpoints
@app.get("/projects", response_model=List[dict])
async def get_projects(user_data: dict = Depends(require_roles("owner", "developer"))):
    try:
        query = supabase.table("projects").select("*")
        if user_data.get("role") == "developer":
            project_ids = assigned_project_ids(user_data)
            if not project_ids:
                return []
            response = query.in_("id", project_ids).execute()
        else:
            response = query.execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/projects/{project_id}", response_model=dict)
async def get_project(project_id: str, user_data: dict = Depends(require_roles("owner", "developer"))):
    try:
        query = supabase.table("projects").select("*").eq("id", project_id)
        if user_data.get("role") == "developer":
            if project_id not in assigned_project_ids(user_data):
                raise HTTPException(status_code=404, detail="Project not found")
        response = query.single().execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=404, detail="Project not found")

@app.post("/projects", response_model=dict)
async def create_project(project: ProjectCreate, user_data: dict = Depends(require_roles("owner"))):
    try:
        response = supabase.table("projects").insert({
            "user_id": get_user_id(user_data),
            "name": project.name,
            "client_id": project.client_id,
            "status": project.status,
            "description": project.description,
            "budget": project.budget,
            "start_date": project.start_date.date().isoformat() if project.start_date else None,
            "end_date": project.end_date.date().isoformat() if project.end_date else None,
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat(),
        }).execute()
        return response.data[0]
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.put("/projects/{project_id}", response_model=dict)
async def update_project(project_id: str, project: ProjectCreate, user_data: dict = Depends(require_roles("owner"))):
    try:
        response = supabase.table("projects").update({
            "name": project.name,
            "client_id": project.client_id,
            "status": project.status,
            "description": project.description,
            "budget": project.budget,
            "start_date": project.start_date.date().isoformat() if project.start_date else None,
            "end_date": project.end_date.date().isoformat() if project.end_date else None,
            "updated_at": datetime.utcnow().isoformat(),
        }).eq("id", project_id).execute()
        return response.data[0]
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.delete("/projects/{project_id}")
async def delete_project(project_id: str, user_data: dict = Depends(require_roles("owner"))):
    try:
        supabase.table("projects").delete().eq("id", project_id).execute()
        return {"message": "Project deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/clients/{client_id}/projects", response_model=List[dict])
async def get_client_projects(client_id: str, user_data: dict = Depends(require_roles("owner"))):
    try:
        response = supabase.table("projects").select("*").eq("client_id", client_id).execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/leads", response_model=List[dict])
async def get_leads(user_data: dict = Depends(require_roles("owner", "sales"))):
    try:
        return owned_records("leads", user_data)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/leads/{lead_id}", response_model=dict)
async def get_lead(lead_id: str, user_data: dict = Depends(require_roles("owner", "sales"))):
    try:
        result = scope_to_user(
            supabase.table("leads").select("*").eq("id", lead_id),
            user_data,
        ).single().execute()
        return result.data
    except Exception:
        raise HTTPException(status_code=404, detail="Lead not found")

@app.post("/leads", response_model=dict)
async def create_lead(lead: Dict[str, Any], user_data: dict = Depends(require_roles("owner", "sales"))):
    fields = ("company", "contact", "email", "phone", "deal_value", "stage", "probability", "status", "notes", "source", "industry", "company_size", "location", "tags", "last_contact", "next_followup")
    values = {key: lead[key] for key in fields if key in lead}
    values.update({"user_id": get_user_id(user_data), "updated_at": datetime.utcnow().isoformat()})
    try:
        result = supabase.table("leads").insert(values).execute()
        return result.data[0]
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.put("/leads/{lead_id}", response_model=dict)
async def update_lead(lead_id: str, lead: Dict[str, Any], user_data: dict = Depends(require_roles("owner", "sales"))):
    fields = ("company", "contact", "email", "phone", "deal_value", "stage", "probability", "status", "notes", "source", "industry", "company_size", "location", "tags", "last_contact", "next_followup")
    values = {key: lead[key] for key in fields if key in lead}
    values["updated_at"] = datetime.utcnow().isoformat()
    try:
        result = scope_to_user(
            supabase.table("leads").update(values).eq("id", lead_id),
            user_data,
        ).execute()
        if not result.data:
            raise HTTPException(status_code=404, detail="Lead not found")
        return result.data[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.delete("/leads/{lead_id}")
async def delete_lead(lead_id: str, user_data: dict = Depends(require_roles("owner", "sales"))):
    try:
        scope_to_user(
            supabase.table("leads").delete().eq("id", lead_id),
            user_data,
        ).execute()
        return {"message": "Lead deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/conversations", response_model=List[dict])
async def get_conversations(user_data: dict = Depends(require_roles("owner", "sales"))):
    try:
        return owned_records("conversations", user_data)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/followups", response_model=List[dict])
async def get_followups(user_data: dict = Depends(require_roles("owner", "sales"))):
    try:
        return owned_records("followups", user_data)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/developers", response_model=List[dict])
async def get_developers(user_data: dict = Depends(require_roles("owner", "developer"))):
    try:
        query = supabase.table("developers").select("*")
        if user_data.get("role") == "developer":
            query = query.ilike("email", user_data.get("email") or "")
        return query.execute().data or []
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/developers", response_model=dict)
async def create_developer(developer: Dict[str, Any], user_data: dict = Depends(require_roles("owner"))):
    values = {
        "user_id": get_user_id(user_data),
        "name": developer.get("name", "").strip(),
        "email": developer.get("email") or developer.get("details", ""),
        "phone": developer.get("phone"),
        "hourly_rate": developer.get("hourly_rate"),
        "skills": developer.get("skills", []),
        "status": developer.get("status", "available"),
    }
    if not values["name"] or not values["email"]:
        raise HTTPException(status_code=422, detail="Developer name and email are required")
    try:
        result = supabase.table("developers").insert(values).execute()
        return result.data[0]
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/assignments", response_model=List[dict])
async def get_assignments(user_data: dict = Depends(require_roles("owner", "developer"))):
    try:
        if user_data.get("role") == "developer":
            developer_rows = supabase.table("developers").select("id").ilike("email", user_data.get("email", "")).execute().data or []
            developer_ids = [developer["id"] for developer in developer_rows]
            if not developer_ids:
                return []
            return supabase.table("assignments").select("*").in_("developer_id", developer_ids).execute().data or []
        return supabase.table("assignments").select("*").execute().data or []
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/expenses", response_model=List[dict])
async def get_expenses(user_data: dict = Depends(require_roles("owner"))):
    try:
        return owned_records("expenses", user_data)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/expenses", response_model=dict)
async def create_expense(expense: Dict[str, Any], user_data: dict = Depends(require_roles("owner"))):
    details = str(expense.get("details") or "")
    amount = expense.get("amount")
    if amount is None:
        amount = next((part for part in details.replace(",", " ").split() if part.replace(".", "", 1).isdigit()), None)
    category = expense.get("category") or details or "General"
    values = {
        "user_id": get_user_id(user_data),
        "category": category,
        "amount": amount or 0,
        "description": expense.get("description") or expense.get("name") or details,
        "date": expense.get("date") or datetime.utcnow().date().isoformat(),
        "status": expense.get("status", "pending"),
    }
    try:
        result = supabase.table("expenses").insert(values).execute()
        return result.data[0]
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/payments", response_model=List[dict])
async def get_payments(user_data: dict = Depends(require_roles("owner"))):
    try:
        return owned_records("payments", user_data)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/payments", response_model=dict)
async def create_payment(payment: Dict[str, Any], user_data: dict = Depends(require_roles("owner"))):
    values = {
        "user_id": get_user_id(user_data),
        "type": payment.get("type") or payment.get("category") or "Other",
        "amount": payment.get("amount", 0),
        "date": payment.get("date") or datetime.utcnow().date().isoformat(),
        "status": payment.get("status", "pending"),
        "description": payment.get("description") or payment.get("name") or "",
    }
    try:
        result = supabase.table("payments").insert(values).execute()
        return result.data[0]
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/tasks", response_model=List[dict])
async def get_tasks(user_data: dict = Depends(require_roles("owner", "sales", "developer"))):
    try:
        return owned_records("tasks", user_data)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/tasks", response_model=dict)
async def create_task(task: Dict[str, Any], user_data: dict = Depends(require_roles("owner", "sales", "developer"))):
    values = {
        "user_id": get_user_id(user_data),
        "title": task.get("title") or task.get("name", ""),
        "description": task.get("description") or task.get("details"),
        "status": task.get("status", "pending"),
        "due_date": task.get("due_date"),
    }
    if not values["title"]:
        raise HTTPException(status_code=422, detail="Task title is required")
    try:
        result = supabase.table("tasks").insert(values).execute()
        return result.data[0]
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/settings", response_model=dict)
async def get_settings(user_data: dict = Depends(require_roles("owner"))):
    try:
        result = supabase.table("workspace_settings").select("preferences").eq("user_id", get_user_id(user_data)).maybe_single().execute()
        return result.data or {"preferences": {}}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/settings/profile", response_model=dict)
async def get_profile(user_data: dict = Depends(require_roles("owner"))):
    metadata = user_data.get("user_metadata") or {}
    return {
        "name": metadata.get("name") or metadata.get("full_name") or "",
        "email": user_data.get("email") or "",
    }

@app.put("/settings", response_model=dict)
async def update_settings(settings: Dict[str, Any], user_data: dict = Depends(require_roles("owner"))):
    try:
        result = supabase.table("workspace_settings").upsert({
            "user_id": get_user_id(user_data),
            "preferences": settings.get("preferences", settings),
            "updated_at": datetime.utcnow().isoformat(),
        }).execute()
        return result.data[0]
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.put("/settings/password", response_model=dict)
async def update_password(passwords: Dict[str, Any], user_data: dict = Depends(require_roles("owner"))):
    current_password = passwords.get("current_password")
    new_password = passwords.get("new_password")
    email = user_data.get("email")
    if not current_password or not new_password or not email:
        raise HTTPException(status_code=422, detail="Current and new passwords are required")
    if len(new_password) < 5:
        raise HTTPException(status_code=422, detail="New password must be at least 5 characters")
    anon_key = os.getenv("SUPABASE_ANON_KEY")
    if not anon_key:
        raise HTTPException(status_code=500, detail="SUPABASE_ANON_KEY must be configured to update passwords")
    try:
        auth_client = create_client(SUPABASE_URL, anon_key)
        auth_client.auth.sign_in_with_password({"email": email, "password": current_password})
    except Exception:
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    try:
        supabase.auth.admin.update_user_by_id(get_user_id(user_data), {"password": new_password})
        return {"message": "Password updated"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.put("/settings/profile", response_model=dict)
async def update_profile(profile: Dict[str, Any], user_data: dict = Depends(require_roles("owner"))):
    name = str(profile.get("name") or "").strip()
    email = str(profile.get("email") or user_data.get("email") or "").strip()
    if not name or not email:
        raise HTTPException(status_code=422, detail="Name and email are required")
    try:
        supabase.auth.admin.update_user_by_id(get_user_id(user_data), {"user_metadata": {"name": name, "full_name": name}})
        result = supabase.table("users").upsert({
            "id": get_user_id(user_data),
            "email": email,
            "full_name": name,
            "updated_at": datetime.utcnow().isoformat(),
        }).execute()
        return {"name": name, "email": email}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

app = CORSMiddleware(
    app=app,
    allow_origins=[
        "https://crm-uc.vercel.app",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
