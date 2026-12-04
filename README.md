# CampusBite

CampusBite is a campus food-ordering application with a browser-based frontend and a FastAPI backend. Students can browse restaurants and menus, manage a cart, and follow order activity. Restaurant owners and delivery partners have role-specific views.

## Tech stack

- Frontend: HTML, CSS, and native JavaScript ES modules
- Backend: Python, FastAPI, SQLAlchemy, and Pydantic
- Database: PostgreSQL (including Supabase-hosted PostgreSQL)
- Authentication: JWT and bcrypt

The frontend includes local demo data and browser storage for its current standalone experience. The backend exposes API routes for authentication, restaurants, orders, owners, delivery, and reminders.

## Run the frontend

From the project root, start a static web server:

```powershell
python -m http.server 5500
```

Open <http://localhost:5500> in a browser. Serving over HTTP is required for JavaScript ES modules.

## Run the backend

In PowerShell, create and activate a virtual environment, then install dependencies:

```powershell
py -m venv Backend\.venv
.\Backend\.venv\Scripts\Activate.ps1
python -m pip install -r Backend\requirements.txt
if (-not (Test-Path Backend\.env)) { Copy-Item Backend\.env.example Backend\.env }
```

Edit `Backend\.env` and set `DATABASE_URL` to a PostgreSQL connection string and `JWT_SECRET` to a long, unique secret. Do not commit `.env` files.

Start the API from the project root:

```powershell
python -m uvicorn app.main:app --app-dir Backend --reload
```

The API documentation is available at <http://127.0.0.1:8000/docs>. Initialize the database tables when the application starts; run the sample seed explicitly with:

```powershell
Push-Location Backend
python -m app.db.seed
Pop-Location
```

Run the seed command after configuring `Backend\.env`.
