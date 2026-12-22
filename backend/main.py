from pathlib import Path
from dotenv import load_dotenv

env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path, override=True)


from fastapi import FastAPI, Depends, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, EmailStr, Field, field_validator
from datetime import date, datetime
from typing import Optional, List, Dict, Any, Literal
import os
import re
import sys
import traceback
from dotenv import load_dotenv
from supabase import create_client, Client
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from uuid import UUID

# Load environment variables
load_dotenv()

security = HTTPBearer()
USER_ROLES = {"owner", "sales", "developer", "pending"}
CURRENCY_CODES = {"INR", "USD", "EUR", "GBP", "AED"}

# Initialize FastAPI app
app = FastAPI(
    title="CRM API",
    description="Client Management CRM for App Development Agency with Supabase"
)

@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    print("Unhandled application error:", repr(exc), file=sys.stdout)
    traceback.print_exception(type(exc), exc, exc.__traceback__, file=sys.stdout)
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected error occurred. Please try again or contact the workspace owner."},
    )


def _safe_error_detail(detail: Any) -> Any:
    if isinstance(detail, dict):
        return "The request could not be completed. Please try again or contact the workspace owner."
    if isinstance(detail, str):
        normalized = detail.lower()
        database_markers = (
            "'code':",
            '"code":',
            "'details':",
            '"details":',
            "'hint':",
            '"hint":',
            "42501",
            "23505",
            "42p01",
            "pgrst",
            "sqlstate",
            "postgrest",
            "postgres",
        )
        if any(marker in normalized for marker in database_markers):
            return "The request could not be completed. Please try again or contact the workspace owner."
    return detail


def _actionable_error(exc: Exception, action: str) -> str:
    message = str(exc).lower()
    if "23503" in message or "foreign key" in message:
        return "A linked record no longer exists. Refresh the form and select valid records."
    if "23505" in message or "duplicate key" in message:
        return "This assignment or record already exists."
    if "23514" in message or "check constraint" in message:
        return "One of the selected values is invalid. Check the status and role choices."
    if "22p02" in message or "invalid input syntax" in message:
        return "Check the selected record IDs, date, and numeric values, then try again."
    if any(marker in message for marker in ("42703", "42p01", "pgrst204", "pgrst205", "schema cache")) or (
        "does not exist" in message and any(marker in message for marker in ("column", "relation"))
    ):
        return "The database is missing a required CRM column. Apply the latest backend migrations and retry."
    if "42501" in message or "permission denied" in message:
        return "The database denied this operation. Verify the Supabase service-role configuration."
    return f"Unable to {action}. Verify the submitted values and try again."


@app.exception_handler(HTTPException)
async def safe_http_exception_handler(request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": _safe_error_detail(exc.detail)},
        headers=exc.headers,
    )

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
    client_code: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        extra = "allow"
        from_attributes = True

class ProjectBase(BaseModel):
    name: str
    client_id: str
    status: str = "planning"  # planning, in_progress, completed, on_hold
    description: Optional[str] = None
    budget: Optional[float] = Field(default=None, ge=0, allow_inf_nan=False)
    currency: Literal["INR", "USD", "EUR", "GBP", "AED"] = "INR"
    progress: int = Field(default=0, ge=0, le=100)
    start_date: Optional[date] = None
    end_date: Optional[date] = None

    @field_validator("name")
    @classmethod
    def require_project_name(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Project name is required.")
        return value

    @field_validator("client_id")
    @classmethod
    def require_client_id(cls, value: str) -> str:
        try:
            UUID(value)
        except (TypeError, ValueError):
            raise ValueError("Select a valid client.")
        return value

    @field_validator("description", "budget", "start_date", "end_date", mode="before")
    @classmethod
    def normalize_empty_optional_fields(cls, value: Any) -> Any:
        return None if isinstance(value, str) and not value.strip() else value

class ProjectCreate(ProjectBase):
    developer_ids: List[str] = Field(default_factory=list)

class AssignmentCreate(BaseModel):
    project_id: str
    developer_id: str
    hours_allocated: Optional[float] = Field(default=None, ge=0)

class Project(ProjectBase):
    id: str
    project_code: Optional[str] = None
    assigned_developer_ids: List[str] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime

    class Config:
        extra = "allow"
        from_attributes = True

class UserBase(BaseModel):
    email: EmailStr
    name: str

class UserCreate(UserBase):
    password: str

class UserRoleUpdate(BaseModel):
    role: Literal["owner", "sales", "developer", "pending"]

class User(BaseModel):
    id: str
    user_code: Optional[str] = None
    dev_code: Optional[str] = None
    email: EmailStr
    full_name: Optional[str] = None
    role: str = "pending"
    created_at: datetime

    class Config:
        extra = "allow"
        from_attributes = True

class Developer(BaseModel):
    id: str
    dev_code: Optional[str] = None
    name: str
    email: EmailStr

    class Config:
        extra = "allow"
        from_attributes = True


def _get_value(value: Any, key: str, default: Any = None) -> Any:
    if isinstance(value, dict):
        return value.get(key, default)
    return getattr(value, key, default)

def _response_data(response: Any, default: Any = None) -> Any:
    if response is None:
        return default
    data = _get_value(response, "data", default)
    return default if data is None else data


def _response_rows(response: Any) -> List[dict]:
    data = _response_data(response, [])
    if isinstance(data, dict):
        return [data]
    return data if isinstance(data, list) else []


def _user_code_for_role(role: str, current_code: Optional[str]) -> str:
    prefixes = {"owner": "OWN", "developer": "DEV", "sales": "SLS", "pending": "USR"}
    match = re.search(r"(\d+)$", current_code or "")
    if role not in prefixes or not match:
        raise ValueError("Cannot preserve the user code sequence")
    return f"{prefixes[role]}-{match.group(1)}"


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
            .select("id, user_code, email, full_name, role")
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
        "user_code": _get_value(profile, "user_code"),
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

def validate_currency(currency: Any) -> str:
    if currency not in CURRENCY_CODES:
        raise HTTPException(status_code=422, detail="Unsupported currency")
    return currency

def enrich_record_links(rows: List[dict]) -> List[dict]:
    client_ids = list({row.get("client_id") for row in rows if row.get("client_id")})
    project_ids = list({row.get("project_id") for row in rows if row.get("project_id")})
    lead_ids = list({row.get("lead_id") for row in rows if row.get("lead_id")})
    member_ids = list({row.get("assigned_to") for row in rows if row.get("assigned_to")})
    clients = supabase.table("clients").select("id, client_code, name").in_("id", client_ids).execute().data or [] if client_ids else []
    projects = supabase.table("projects").select("id, project_code, name").in_("id", project_ids).execute().data or [] if project_ids else []
    leads = supabase.table("leads").select("id, company").in_("id", lead_ids).execute().data or [] if lead_ids else []
    members = supabase.table("users").select("id, user_code, full_name, email, role").in_("id", member_ids).execute().data or [] if member_ids else []
    developer_emails = [member.get("email") for member in members if member.get("role") == "developer" and member.get("email")]
    developer_code_rows = supabase.table("developers").select("email, dev_code").in_("email", developer_emails).execute().data or [] if developer_emails else []
    developer_codes = {(developer.get("email") or "").lower(): developer.get("dev_code") for developer in developer_code_rows}
    lookup = lambda collection: {item["id"]: item for item in collection}
    client_map, project_map, lead_map, member_map = map(lookup, (clients, projects, leads, members))
    for row in rows:
        client = client_map.get(row.get("client_id"), {})
        project = project_map.get(row.get("project_id"), {})
        lead = lead_map.get(row.get("lead_id"), {})
        member = member_map.get(row.get("assigned_to"), {})
        row["client_code"] = client.get("client_code")
        row["client_name"] = client.get("name")
        row["project_code"] = project.get("project_code")
        row["project_name"] = project.get("name")
        row["lead_company"] = lead.get("company")
        row["assignee_code"] = developer_codes.get((member.get("email") or "").lower()) if member.get("role") == "developer" else member.get("user_code")
        row["assignee_code"] = row["assignee_code"] or member.get("user_code")
        row["assignee_name"] = member.get("full_name") or member.get("email")
    return rows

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

def _sync_project_assignments(project_id: str, developer_ids: List[str], user_data: dict) -> None:
    selected_ids = list(dict.fromkeys(developer_ids))
    if selected_ids:
        valid_developers = (
            supabase.table("developers")
            .select("id")
            .in_("id", selected_ids)
            .execute()
            .data or []
        )
        valid_ids = {developer["id"] for developer in valid_developers}
        if valid_ids != set(selected_ids):
            raise HTTPException(status_code=422, detail="One or more selected developers do not exist")

    existing = (
        supabase.table("assignments")
        .select("id, developer_id")
        .eq("project_id", project_id)
        .execute()
        .data or []
    )
    existing_by_developer = {assignment["developer_id"]: assignment["id"] for assignment in existing}
    new_ids = [developer_id for developer_id in selected_ids if developer_id not in existing_by_developer]
    removed_ids = [developer_id for developer_id in existing_by_developer if developer_id not in selected_ids]

    if new_ids:
        supabase.table("assignments").insert([
            {
                "user_id": get_user_id(user_data),
                "project_id": project_id,
                "developer_id": developer_id,
                "status": "assigned",
            }
            for developer_id in new_ids
        ]).execute()

    if removed_ids:
        supabase.table("assignments").delete().eq("project_id", project_id).in_("developer_id", removed_ids).execute()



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
        auth_user = _get_value(response, "user")
        auth_user_id = _get_value(auth_user, "id")
        profile = {}
        if auth_user_id:
            profile_result = (
                supabase.table("users")
                .select("id, user_code")
                .eq("id", str(auth_user_id))
                .maybe_single()
                .execute()
            )
            profile = _get_value(profile_result, "data") or {}
        return {
            "message": "Signup successful",
            "user": {
                "id": str(auth_user_id) if auth_user_id else None,
                "email": str(_get_value(auth_user, "email") or user.email),
                "user_code": _get_value(profile, "user_code"),
            } if auth_user_id else None,
        }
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
            .select("id, user_code, email, full_name, role")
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
                "user_code": _get_value(profile, "user_code"),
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
        "user_code": user_data.get("user_code"),
        "role": user_data.get("role", "pending"),
    }

@app.get("/users", response_model=List[User])
async def list_users(user_data: dict = Depends(require_roles("owner"))):
    try:
        result = (
            supabase.table("users")
            .select("id, user_code, email, full_name, role, created_at")
            .order("created_at")
            .execute()
        )
        users = _response_data(result, [])
        if not isinstance(users, list):
            users = []
        developer_users = [user for user in users if user.get("role") == "developer" and user.get("email")]
        if developer_users:
            emails = [user["email"] for user in developer_users]
            developer_result = supabase.table("developers").select("email, dev_code").in_("email", emails).execute()
            developers = _response_data(developer_result, [])
            if not isinstance(developers, list):
                developers = []
            developer_codes = {(developer.get("email") or "").lower(): developer.get("dev_code") for developer in developers}
            for user in developer_users:
                user["dev_code"] = developer_codes.get(user["email"].lower())
        return users
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.put("/users/{user_id}/role", response_model=User)
async def update_user_role(
    user_id: str,
    role_update: UserRoleUpdate,
    user_data: dict = Depends(require_roles("owner")),
):
    if user_id == get_user_id(user_data) and role_update.role != "owner":
        raise HTTPException(status_code=400, detail="You cannot demote your own owner role")
    try:
        current_result = (
            supabase.table("users")
            .select("id, user_code")
            .eq("id", user_id)
            .maybe_single()
            .execute()
        )
        current_user = _response_data(current_result, {})
        if not current_user:
            raise HTTPException(status_code=404, detail="User not found")
        result = (
            supabase.table("users")
            .update({
                "role": role_update.role,
                "user_code": _user_code_for_role(role_update.role, current_user.get("user_code")),
                "updated_at": datetime.utcnow().isoformat(),
            })
            .eq("id", user_id)
            .execute()
        )
        rows = _response_rows(result)
        if not isinstance(rows, list) or not rows:
            raise HTTPException(status_code=404, detail="User not found")
        return rows[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=_actionable_error(e, "update the user role"))

@app.get("/team-members", response_model=List[dict])
async def list_team_members(user_data: dict = Depends(require_roles("owner", "sales", "developer"))):
    try:
        result = (
            supabase.table("users")
            .select("id, user_code, full_name, email, role")
            .in_("role", ["owner", "sales", "developer"])
            .order("full_name")
            .execute()
        )
        return _response_data(result, [])
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# Client endpoints
@app.get("/clients", response_model=List[Client])
async def get_clients(user_data: dict = Depends(require_roles("owner", "sales"))):
    try:
        response = scope_to_user(supabase.table("clients").select("*"), user_data).execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/clients/{client_id}", response_model=Client)
async def get_client(client_id: str, user_data: dict = Depends(require_roles("owner", "sales"))):
    try:
        response = scope_to_user(
            supabase.table("clients").select("*").eq("id", client_id),
            user_data,
        ).single().execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=404, detail="Client not found")

@app.post("/clients", response_model=Client)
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
        rows = _response_rows(response)
        if not rows:
            raise HTTPException(status_code=500, detail="Client was created but the saved record could not be loaded")
        return rows[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.put("/clients/{client_id}", response_model=Client)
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
        rows = _response_rows(response)
        if not rows:
            raise HTTPException(status_code=404, detail="Client not found")
        return rows[0]
    except HTTPException:
        raise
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
@app.get("/projects", response_model=List[Project])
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
        projects = response.data or []
        client_ids = list({project.get("client_id") for project in projects if project.get("client_id")})
        project_ids = [project["id"] for project in projects]
        assignments = supabase.table("assignments").select("project_id, developer_id").in_("project_id", project_ids).execute().data or [] if project_ids else []
        developer_ids = list({assignment.get("developer_id") for assignment in assignments if assignment.get("developer_id")})
        developers = supabase.table("developers").select("id, dev_code, name").in_("id", developer_ids).execute().data or [] if developer_ids else []
        developers_by_id = {developer["id"]: developer for developer in developers}
        assigned_by_project: Dict[str, List[dict]] = {}
        for assignment in assignments:
            developer = developers_by_id.get(assignment.get("developer_id"))
            if developer:
                assigned_by_project.setdefault(assignment["project_id"], []).append(developer)
        if client_ids:
            clients = supabase.table("clients").select("id, client_code, name, company").in_("id", client_ids).execute().data or []
            clients_by_id = {client["id"]: client for client in clients}
            for project in projects:
                project["client_code"] = clients_by_id.get(project.get("client_id"), {}).get("client_code")
                project["client_name"] = clients_by_id.get(project.get("client_id"), {}).get("name")
        for project in projects:
            project["assigned_developers"] = assigned_by_project.get(project["id"], [])
        return projects
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/projects/{project_id}", response_model=Project)
async def get_project(project_id: str, user_data: dict = Depends(require_roles("owner", "developer"))):
    try:
        query = supabase.table("projects").select("*").eq("id", project_id)
        if user_data.get("role") == "developer":
            if project_id not in assigned_project_ids(user_data):
                raise HTTPException(status_code=404, detail="Project not found")
        response = query.single().execute()
        project = response.data
        assignment_rows = (
            supabase.table("assignments")
            .select("developer_id")
            .eq("project_id", project_id)
            .execute()
            .data or []
        )
        project["assigned_developer_ids"] = [row["developer_id"] for row in assignment_rows]
        client_result = supabase.table("clients").select("client_code, name, company").eq("id", project["client_id"]).maybe_single().execute()
        project["client_code"] = (client_result.data or {}).get("client_code")
        project["client_name"] = (client_result.data or {}).get("name")
        return project
    except Exception as e:
        raise HTTPException(status_code=404, detail="Project not found")

@app.post("/projects", response_model=Project)
async def create_project(project: ProjectCreate, user_data: dict = Depends(require_roles("owner"))):
    try:
        response = supabase.table("projects").insert({
            "user_id": get_user_id(user_data),
            "name": project.name,
            "client_id": project.client_id,
            "status": project.status,
            "description": project.description,
            "budget": project.budget,
            "currency": project.currency,
            "progress": project.progress,
            "start_date": project.start_date.isoformat() if project.start_date else None,
            "end_date": project.end_date.isoformat() if project.end_date else None,
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat(),
        }).execute()
        rows = _response_rows(response)
        if not rows:
            raise HTTPException(status_code=500, detail="Project was created but the saved record could not be loaded")
        created_project = rows[0]
        _sync_project_assignments(created_project["id"], project.developer_ids, user_data)
        created_project["assigned_developer_ids"] = project.developer_ids
        return created_project
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=_actionable_error(e, "create the project"))

@app.put("/projects/{project_id}", response_model=Project)
async def update_project(project_id: str, project: ProjectCreate, user_data: dict = Depends(require_roles("owner"))):
    try:
        response = supabase.table("projects").update({
            "name": project.name,
            "client_id": project.client_id,
            "status": project.status,
            "description": project.description,
            "budget": project.budget,
            "currency": project.currency,
            "progress": project.progress,
            "start_date": project.start_date.isoformat() if project.start_date else None,
            "end_date": project.end_date.isoformat() if project.end_date else None,
            "updated_at": datetime.utcnow().isoformat(),
        }).eq("id", project_id).execute()
        rows = _response_rows(response)
        if not rows:
            raise HTTPException(status_code=404, detail="Project not found")
        _sync_project_assignments(project_id, project.developer_ids, user_data)
        rows[0]["assigned_developer_ids"] = project.developer_ids
        return rows[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=_actionable_error(e, "update the project"))

@app.delete("/projects/{project_id}")
async def delete_project(project_id: str, user_data: dict = Depends(require_roles("owner"))):
    try:
        supabase.table("projects").delete().eq("id", project_id).execute()
        return {"message": "Project deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/clients/{client_id}/projects", response_model=List[Project])
async def get_client_projects(client_id: str, user_data: dict = Depends(require_roles("owner"))):
    try:
        response = supabase.table("projects").select("*").eq("client_id", client_id).execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/task-projects", response_model=List[dict])
async def get_task_projects(user_data: dict = Depends(require_roles("owner", "sales", "developer"))):
    try:
        query = supabase.table("projects").select("id, project_code, client_id, name")
        if user_data.get("role") == "developer":
            project_ids = assigned_project_ids(user_data)
            if not project_ids:
                return []
            query = query.in_("id", project_ids)
        return query.execute().data or []
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/leads", response_model=List[dict])
async def get_leads(user_data: dict = Depends(require_roles("owner", "sales"))):
    try:
        leads = owned_records("leads", user_data)
        client_ids = list({lead.get("client_id") for lead in leads if lead.get("client_id")})
        clients = supabase.table("clients").select("id, client_code").in_("id", client_ids).execute().data or [] if client_ids else []
        client_codes = {client["id"]: client.get("client_code") for client in clients}
        for lead in leads:
            lead["client_code"] = client_codes.get(lead.get("client_id"))
            lead["currency"] = lead.get("currency") or "INR"
        return leads
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/leads/{lead_id}/convert", response_model=dict)
async def convert_lead_to_client(lead_id: str, user_data: dict = Depends(require_roles("owner", "sales"))):
    try:
        lead_result = scope_to_user(
            supabase.table("leads").select("*").eq("id", lead_id),
            user_data,
        ).maybe_single().execute()
        lead = lead_result.data
        if not lead:
            raise HTTPException(status_code=404, detail="Lead not found")
        if lead.get("client_id"):
            client_result = supabase.table("clients").select("*").eq("id", lead["client_id"]).maybe_single().execute()
            return {"lead": lead, "client": client_result.data}

        email = str(lead.get("email") or "").strip()
        if not email:
            raise HTTPException(status_code=422, detail="A lead email is required to convert it to a client")

        matching_clients = supabase.table("clients").select("*").ilike("email", email).limit(1).execute().data or []
        if matching_clients:
            client = matching_clients[0]
        else:
            client_result = supabase.table("clients").insert({
                "user_id": get_user_id(user_data),
                "name": lead.get("contact") or lead.get("company") or email,
                "email": email,
                "phone": lead.get("phone"),
                "company": lead.get("company"),
                "status": "active",
                "notes": lead.get("notes"),
            }).execute()
            client_rows = _response_rows(client_result)
            if not client_rows:
                raise HTTPException(status_code=500, detail="Client was created but the saved record could not be loaded")
            client = client_rows[0]

        updated_lead = scope_to_user(
            supabase.table("leads").update({
                "client_id": client["id"],
                "updated_at": datetime.utcnow().isoformat(),
            }).eq("id", lead_id),
            user_data,
        ).execute()
        updated_lead_rows = _response_rows(updated_lead)
        if not updated_lead_rows:
            raise HTTPException(status_code=404, detail="Lead not found")
        return {"lead": updated_lead_rows[0], "client": client}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=_actionable_error(e, "convert the lead to a client"))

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
    fields = ("company", "contact", "email", "phone", "deal_value", "currency", "stage", "probability", "status", "notes", "source", "industry", "company_size", "location", "tags", "last_contact", "next_followup")
    values = {key: lead[key] for key in fields if key in lead}
    values["currency"] = validate_currency(values.get("currency", "INR"))
    values.update({"user_id": get_user_id(user_data), "updated_at": datetime.utcnow().isoformat()})
    try:
        result = supabase.table("leads").insert(values).execute()
        rows = _response_rows(result)
        if not rows:
            raise HTTPException(status_code=500, detail="Lead was created but the saved record could not be loaded")
        return rows[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=_actionable_error(e, "create the lead"))

@app.put("/leads/{lead_id}", response_model=dict)
async def update_lead(lead_id: str, lead: Dict[str, Any], user_data: dict = Depends(require_roles("owner", "sales"))):
    fields = ("company", "contact", "email", "phone", "deal_value", "currency", "stage", "probability", "status", "notes", "source", "industry", "company_size", "location", "tags", "last_contact", "next_followup")
    values = {key: lead[key] for key in fields if key in lead}
    allowed_stages = {"Qualification", "Discovery", "Proposal", "Negotiation", "Closed"}
    allowed_statuses = {"active", "warm", "cold", "closed_won", "closed_lost"}
    if "stage" in values and (not isinstance(values["stage"], str) or values["stage"] not in allowed_stages):
        raise HTTPException(status_code=422, detail="Choose a valid lead stage.")
    if "status" in values and (not isinstance(values["status"], str) or values["status"] not in allowed_statuses):
        raise HTTPException(status_code=422, detail="Choose a valid lead status.")
    if "probability" in values:
        try:
            values["probability"] = int(values["probability"])
        except (TypeError, ValueError):
            raise HTTPException(status_code=422, detail="Win probability must be a whole number from 0 to 100.")
        if not 0 <= values["probability"] <= 100:
            raise HTTPException(status_code=422, detail="Win probability must be a whole number from 0 to 100.")
    if "currency" in values:
        values["currency"] = validate_currency(values["currency"])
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
        raise HTTPException(status_code=400, detail=_actionable_error(e, "update the lead"))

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
        return enrich_record_links(owned_records("followups", user_data))
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/followups", response_model=dict)
async def create_followup(followup: Dict[str, Any], user_data: dict = Depends(require_roles("owner", "sales"))):
    required = ("company", "contact", "due_date", "type", "notes")
    missing = [field for field in required if not str(followup.get(field) or "").strip()]
    if missing:
        raise HTTPException(status_code=422, detail=f"Required follow-up fields: {', '.join(missing)}")
    values = {
        "user_id": get_user_id(user_data),
        "lead_id": followup.get("lead_id") or None,
        "client_id": followup.get("client_id") or None,
        "project_id": followup.get("project_id") or None,
        "assigned_to": followup.get("assigned_to") or None,
        "assigned_role": followup.get("assigned_role") or None,
        "company": followup["company"],
        "contact": followup["contact"],
        "due_date": followup["due_date"],
        "status": followup.get("status", "pending"),
        "type": followup["type"],
        "notes": followup["notes"],
        "priority": followup.get("priority", "medium"),
        "deal_value": followup.get("deal_value"),
        "currency": validate_currency(followup.get("currency", "INR")),
        "last_contact": followup.get("last_contact") or None,
    }
    try:
        result = supabase.table("followups").insert(values).execute()
        rows = _response_rows(result)
        if not rows:
            raise HTTPException(status_code=500, detail="Follow-up was created but the saved record could not be loaded")
        return enrich_record_links(rows)[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/developers", response_model=List[Developer])
async def get_developers(user_data: dict = Depends(require_roles("owner", "developer"))):
    try:
        query = supabase.table("developers").select("*")
        if user_data.get("role") == "developer":
            query = query.ilike("email", user_data.get("email") or "")
        return query.execute().data or []
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/developers", response_model=Developer)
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
        rows = _response_rows(result)
        if not rows:
            raise HTTPException(status_code=500, detail="Developer was created but the saved record could not be loaded")
        return rows[0]
    except HTTPException:
        raise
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
            rows = supabase.table("assignments").select("*").in_("developer_id", developer_ids).execute().data or []
        else:
            rows = supabase.table("assignments").select("*").execute().data or []
        project_ids = list({row.get("project_id") for row in rows if row.get("project_id")})
        developer_ids = list({row.get("developer_id") for row in rows if row.get("developer_id")})
        projects = supabase.table("projects").select("id, project_code, name").in_("id", project_ids).execute().data or [] if project_ids else []
        developers = supabase.table("developers").select("id, dev_code, name").in_("id", developer_ids).execute().data or [] if developer_ids else []
        projects_by_id = {project["id"]: project for project in projects}
        developers_by_id = {developer["id"]: developer for developer in developers}
        for row in rows:
            project = projects_by_id.get(row.get("project_id"), {})
            developer = developers_by_id.get(row.get("developer_id"), {})
            row["project_code"] = project.get("project_code")
            row["project_name"] = project.get("name")
            row["dev_code"] = developer.get("dev_code")
            row["developer_name"] = developer.get("name")
        return rows
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/assignments", response_model=dict)
async def create_assignment(assignment: AssignmentCreate, user_data: dict = Depends(require_roles("owner"))):
    try:
        for field, value in (("project_id", assignment.project_id), ("developer_id", assignment.developer_id)):
            try:
                UUID(value)
            except (TypeError, ValueError):
                raise HTTPException(status_code=422, detail=f"Choose a valid {field.replace('_', ' ')}.")

        project_result = (
            supabase.table("projects")
            .select("id, project_code, name")
            .eq("id", assignment.project_id)
            .maybe_single()
            .execute()
        )
        project = _response_data(project_result)
        if not project:
            raise HTTPException(status_code=404, detail="Select an existing project.")

        developer_result = (
            supabase.table("developers")
            .select("id, dev_code, name")
            .eq("id", assignment.developer_id)
            .maybe_single()
            .execute()
        )
        developer = _response_data(developer_result)
        if not developer:
            raise HTTPException(status_code=404, detail="Select an existing developer.")

        existing_result = (
            supabase.table("assignments")
            .select("id")
            .eq("project_id", assignment.project_id)
            .eq("developer_id", assignment.developer_id)
            .limit(1)
            .execute()
        )
        if _response_rows(existing_result):
            raise HTTPException(status_code=409, detail="This developer is already assigned to the selected project.")

        result = supabase.table("assignments").insert({
            "user_id": get_user_id(user_data),
            "project_id": assignment.project_id,
            "developer_id": assignment.developer_id,
            "hours_allocated": assignment.hours_allocated,
            "status": "assigned",
        }).execute()
        rows = _response_rows(result)
        if not rows:
            raise HTTPException(status_code=500, detail="Assignment was saved but could not be loaded.")

        created = rows[0]
        created["project_code"] = project.get("project_code")
        created["project_name"] = project.get("name")
        created["dev_code"] = developer.get("dev_code")
        created["developer_name"] = developer.get("name")
        return created
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=_actionable_error(e, "create the assignment"))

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
        "currency": validate_currency(expense.get("currency", "INR")),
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
        rows = owned_records("payments", user_data)
        client_ids = list({row.get("client_id") for row in rows if row.get("client_id")})
        project_ids = list({row.get("project_id") for row in rows if row.get("project_id")})
        clients = supabase.table("clients").select("id, client_code, name").in_("id", client_ids).execute().data or [] if client_ids else []
        projects = supabase.table("projects").select("id, project_code, name").in_("id", project_ids).execute().data or [] if project_ids else []
        clients_by_id = {client["id"]: client for client in clients}
        projects_by_id = {project["id"]: project for project in projects}
        for row in rows:
            client = clients_by_id.get(row.get("client_id"), {})
            project = projects_by_id.get(row.get("project_id"), {})
            row["client_code"] = client.get("client_code")
            row["client_name"] = client.get("name")
            row["project_code"] = project.get("project_code")
            row["project_name"] = project.get("name")
            row["amount"] = float(row.get("amount") or 0)
            row["currency"] = row.get("currency") or "INR"
        return rows
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/payments/{payment_id}", response_model=dict)
async def get_payment(payment_id: str, user_data: dict = Depends(require_roles("owner"))):
    try:
        result = supabase.table("payments").select("*").eq("id", payment_id).maybe_single().execute()
        if not result.data:
            raise HTTPException(status_code=404, detail="Payment not found")
        payment = result.data
        payment["amount"] = float(payment.get("amount") or 0)
        payment["currency"] = payment.get("currency") or "INR"
        if payment.get("client_id"):
            client_result = supabase.table("clients").select("client_code, name").eq("id", payment["client_id"]).maybe_single().execute()
            client = client_result.data or {}
            payment["client_code"] = client.get("client_code")
            payment["client_name"] = client.get("name")
        if payment.get("project_id"):
            project_result = supabase.table("projects").select("project_code, name").eq("id", payment["project_id"]).maybe_single().execute()
            project = project_result.data or {}
            payment["project_code"] = project.get("project_code")
            payment["project_name"] = project.get("name")
        return payment
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/payments", response_model=dict)
async def create_payment(payment: Dict[str, Any], user_data: dict = Depends(require_roles("owner"))):
    values = {
        "user_id": get_user_id(user_data),
        "type": payment.get("type") or payment.get("category") or "Other",
        "amount": payment.get("amount", 0),
        "currency": validate_currency(payment.get("currency", "INR")),
        "client_id": payment.get("client_id") or None,
        "project_id": payment.get("project_id") or None,
        "date": payment.get("date") or datetime.utcnow().date().isoformat(),
        "due_date": payment.get("due_date") or None,
        "status": payment.get("status", "pending"),
        "description": payment.get("description") or payment.get("name") or "",
    }
    try:
        result = supabase.table("payments").insert(values).execute()
        rows = _response_rows(result)
        if not rows:
            raise HTTPException(status_code=500, detail="Payment was created but the saved record could not be loaded")
        return rows[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.put("/payments/{payment_id}", response_model=dict)
async def update_payment(payment_id: str, payment: Dict[str, Any], user_data: dict = Depends(require_roles("owner"))):
    fields = ("type", "amount", "currency", "client_id", "project_id", "date", "due_date", "status", "description")
    values = {key: payment[key] for key in fields if key in payment}
    if "currency" in payment:
        values["currency"] = validate_currency(payment["currency"])
    values["updated_at"] = datetime.utcnow().isoformat()
    try:
        result = supabase.table("payments").update(values).eq("id", payment_id).execute()
        rows = _response_rows(result)
        if not rows:
            raise HTTPException(status_code=404, detail="Payment not found")
        return rows[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/tasks", response_model=List[dict])
async def get_tasks(user_data: dict = Depends(require_roles("owner", "sales", "developer"))):
    try:
        if user_data.get("role") != "developer":
            return enrich_record_links(owned_records("tasks", user_data))
        user_id = get_user_id(user_data)
        created = supabase.table("tasks").select("*").eq("user_id", user_id).execute().data or []
        assigned = supabase.table("tasks").select("*").eq("assigned_to", user_id).execute().data or []
        return enrich_record_links(list({task["id"]: task for task in created + assigned}.values()))
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/tasks", response_model=dict)
async def create_task(task: Dict[str, Any], user_data: dict = Depends(require_roles("owner", "sales", "developer"))):
    title = str(task.get("title") or task.get("name") or "").strip()
    if not title:
        raise HTTPException(status_code=422, detail="Task title is required.")

    status_value = task.get("status") or "pending"
    if not isinstance(status_value, str) or status_value not in {"pending", "in_progress", "completed"}:
        raise HTTPException(status_code=422, detail="Choose a valid task status.")

    due_date = task.get("due_date") or None
    if due_date is not None:
        if not isinstance(due_date, str):
            raise HTTPException(status_code=422, detail="Due date must be a date in YYYY-MM-DD format.")
        try:
            date.fromisoformat(due_date)
        except ValueError:
            raise HTTPException(status_code=422, detail="Due date must be a date in YYYY-MM-DD format.")

    linked_ids = {
        "client_id": task.get("client_id") or None,
        "project_id": task.get("project_id") or None,
        "lead_id": task.get("lead_id") or None,
        "assigned_to": task.get("assigned_to") or None,
    }
    for field, value in linked_ids.items():
        if value is not None:
            try:
                UUID(str(value))
            except (TypeError, ValueError):
                raise HTTPException(status_code=422, detail=f"{field.replace('_', ' ').capitalize()} must reference a valid record.")

    assigned_role = task.get("assigned_role") or None
    if assigned_role is not None and (not isinstance(assigned_role, str) or assigned_role not in {"owner", "sales", "developer"}):
        raise HTTPException(status_code=422, detail="Choose a valid assignee role.")

    values = {
        "user_id": get_user_id(user_data),
        "title": title,
        "description": task.get("description") or task.get("details") or None,
        "status": status_value,
        "due_date": due_date,
        **linked_ids,
        "assigned_role": assigned_role,
    }
    try:
        result = supabase.table("tasks").insert(values).execute()
        rows = _response_rows(result)
        if not rows:
            raise HTTPException(status_code=500, detail="Task was created but the saved record could not be loaded")
        return enrich_record_links(rows)[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=_actionable_error(e, "create the task"))

@app.put("/tasks/{task_id}", response_model=dict)
async def update_task(task_id: str, task: Dict[str, Any], user_data: dict = Depends(require_roles("owner", "sales", "developer"))):
    fields = ("title", "description", "status", "due_date", "client_id", "project_id", "lead_id", "assigned_to", "assigned_role")
    values = {key: task[key] for key in fields if key in task}

    if "title" in values:
        values["title"] = str(values["title"] or "").strip()
        if not values["title"]:
            raise HTTPException(status_code=422, detail="Task title is required.")
    if "description" in values:
        values["description"] = str(values["description"] or "").strip() or None
    elif "details" in task:
        values["description"] = str(task.get("details") or "").strip() or None

    if "status" in values and (not isinstance(values["status"], str) or values["status"] not in {"pending", "in_progress", "completed"}):
        raise HTTPException(status_code=422, detail="Choose a valid task status.")

    if "due_date" in values:
        due_date = values["due_date"] or None
        if due_date is not None:
            if not isinstance(due_date, str):
                raise HTTPException(status_code=422, detail="Due date must be a date in YYYY-MM-DD format.")
            try:
                date.fromisoformat(due_date)
            except ValueError:
                raise HTTPException(status_code=422, detail="Due date must be a date in YYYY-MM-DD format.")
        values["due_date"] = due_date

    for field in ("client_id", "project_id", "lead_id", "assigned_to"):
        if field in values:
            value = values[field] or None
            if value is not None:
                try:
                    UUID(str(value))
                except (TypeError, ValueError):
                    raise HTTPException(status_code=422, detail=f"{field.replace('_', ' ').capitalize()} must reference a valid record.")
            values[field] = value

    if "assigned_role" in values:
        assigned_role = values["assigned_role"] or None
        if assigned_role is not None and (not isinstance(assigned_role, str) or assigned_role not in {"owner", "sales", "developer"}):
            raise HTTPException(status_code=422, detail="Choose a valid assignee role.")
        values["assigned_role"] = assigned_role

    if not values:
        raise HTTPException(status_code=422, detail="Provide at least one task field to update.")
    values["updated_at"] = datetime.utcnow().isoformat()

    try:
        query = supabase.table("tasks").update(values).eq("id", task_id)
        if user_data.get("role") == "developer":
            user_id = get_user_id(user_data)
            query = query.or_(f"user_id.eq.{user_id},assigned_to.eq.{user_id}")
        rows = _response_rows(query.execute())
        if not rows:
            raise HTTPException(status_code=404, detail="Task not found.")
        return enrich_record_links(rows)[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=_actionable_error(e, "update the task"))

@app.get("/settings", response_model=dict)
async def get_settings(user_data: dict = Depends(require_roles("owner"))):
    try:
        result = supabase.table("workspace_settings").select("preferences").eq("user_id", get_user_id(user_data)).maybe_single().execute()
        data = _response_data(result, {})
        return data if isinstance(data, dict) else {"preferences": {}}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/settings/profile", response_model=dict)
async def get_profile(user_data: dict = Depends(require_roles("owner"))):
    metadata = user_data.get("user_metadata") or {}
    return {
        "id": get_user_id(user_data),
        "user_code": user_data.get("user_code"),
        "name": metadata.get("name") or metadata.get("full_name") or "",
        "email": user_data.get("email") or "",
    }

@app.put("/settings", response_model=dict)
async def update_settings(settings: Dict[str, Any], user_data: dict = Depends(require_roles("owner"))):
    try:
        preferences = settings.get("preferences", settings)
        result = supabase.table("workspace_settings").upsert({
            "user_id": get_user_id(user_data),
            "preferences": preferences,
            "updated_at": datetime.utcnow().isoformat(),
        }).execute()
        rows = _response_data(result, [])
        return rows[0] if isinstance(rows, list) and rows else {"preferences": preferences}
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
        rows = _response_rows(result)
        if not rows:
            raise HTTPException(status_code=500, detail="Unable to load updated user profile")
        return {
            "id": rows[0]["id"],
            "user_code": rows[0].get("user_code"),
            "name": name,
            "email": email,
        }
    except HTTPException:
        raise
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
