# VigilZone - Setup Guide

This guide will help you set up the VigilZone Surveillance Detection System on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Python 3.11+** (for Django backend)
- **Node.js 16+** and npm (for React frontend)
- **Git**

## Project Structure

```
295A_new/
├── backend/         # Django REST API
│   └── server/      # Django project
└── frontend/        # React application
```

---

## Backend Setup (Django)

### 1. Navigate to Backend Directory

```bash
cd backend
```

### 2. Create Virtual Environment

```bash
python3.11 -m venv venv
```

### 3. Activate Virtual Environment

**macOS/Linux:**
```bash
source venv/bin/activate
```

**Windows:**
```bash
venv\Scripts\activate
```

### 4. Install Dependencies

```bash
pip install --upgrade pip
pip install -r requirements.txt
```

### 5. Set Up Environment Variables

```bash
cd server
cp .env.example .env
```

The `.env` file contains:
```
DJANGO_DEBUG=1
```

### 6. Run Database Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### 7. Create Superuser (Admin Account)

```bash
python manage.py createsuperuser
```

Follow the prompts to create your admin account. Example:
- Username: `admin`
- Email: `admin@example.com`
- Password: `[your secure password]`

### 8. Start Backend Server

```bash
python manage.py runserver
```

The backend API will be available at: **http://127.0.0.1:8000**

Django Admin Panel: **http://127.0.0.1:8000/admin**

---

## Frontend Setup (React)

### 1. Navigate to Frontend Directory

Open a **new terminal** and navigate to the frontend:

```bash
cd frontend
```

### 2. Install Dependencies

```bash
npm install --legacy-peer-deps
```

> **Note:** The `--legacy-peer-deps` flag is used to handle peer dependency conflicts.

### 3. Set Up Environment Variables

```bash
cp .env.example .env
```

The `.env` file should contain:
```
REACT_APP_API_BASE=http://localhost:8000/api
REACT_APP_TENANT_ID=1
```

### 4. Start Frontend Development Server

```bash
npm start
```

The frontend will be available at: **http://localhost:3000**

---

## Verification

Once both servers are running, you should see:

1. **Backend**: Django server running on `http://127.0.0.1:8000`
2. **Frontend**: React app running on `http://localhost:3000`

### Test the Application

1. Open your browser and go to `http://localhost:3000`
2. You should see the VigilZone login page
3. Use the credentials you created with `createsuperuser` to log in

---

## Common Issues & Solutions

### Issue: Python version error
**Solution:** Make sure you're using Python 3.11 or higher:
```bash
python3.11 --version
```

### Issue: `pip install` fails
**Solution:** Upgrade pip and try again:
```bash
pip install --upgrade pip
pip install -r requirements.txt
```

### Issue: Port already in use
**Solution:** 
- Backend: Stop any process using port 8000
- Frontend: Stop any process using port 3000

**macOS/Linux:**
```bash
lsof -ti:8000 | xargs kill -9  # Kill process on port 8000
lsof -ti:3000 | xargs kill -9  # Kill process on port 3000
```

**Windows:**
```bash
netstat -ano | findstr :8000
taskkill /PID [PID_NUMBER] /F
```

### Issue: Database migrations fail
**Solution:** Delete the database and start fresh:
```bash
cd backend/server
rm db.sqlite3
python manage.py migrate
python manage.py createsuperuser
```

### Issue: Module not found errors in frontend
**Solution:** Clear cache and reinstall:
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

### Issue: CORS errors
**Solution:** Ensure `django-cors-headers` is installed and configured in `backend/server/server/settings.py`. The default configuration should allow `localhost:3000`.

---

## Development Workflow

### Running Both Servers

You'll need **two terminal windows**:

**Terminal 1 (Backend):**
```bash
cd backend
source venv/bin/activate  # or venv\Scripts\activate on Windows
cd server
python manage.py runserver
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm start
```

### Stopping the Servers

- **Backend**: Press `Ctrl+C` in the backend terminal
- **Frontend**: Press `Ctrl+C` in the frontend terminal

---

## Available Scripts

### Backend

```bash
# Run server
python manage.py runserver

# Create migrations
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Run tests
python manage.py test

# Access Django shell
python manage.py shell
```

### Frontend

```bash
# Start development server
npm start

# Build for production
npm run build

# Run tests
npm test

# Eject from Create React App (irreversible)
npm run eject
```

---

## Project Structure Details

### Backend API Endpoints

- `POST /api/auth/register/` - User registration
- `POST /api/auth/token/` - Login (get JWT tokens)
- `POST /api/auth/refresh/` - Refresh access token
- `GET /api/cameras/` - List cameras (requires authentication)
- `GET /api/incidents/` - List incidents (requires authentication)

### Frontend Routes

- `/` - Redirects to login
- `/login` - Login page
- `/signup` - Registration page
- `/dashboard` - Main dashboard (requires authentication)
- `/profile` - User profile (requires authentication)

---

## Next Steps

After successful setup:

1. **Create a regular user account** via the signup page
2. **Log in** with your credentials
3. **Explore the dashboard**
4. **Access the Django admin panel** to manage data

---

## Tech Stack

### Backend
- Django 5.2.7
- Django REST Framework
- SimpleJWT (JWT authentication)
- SQLite (development database)
- CORS Headers

### Frontend
- React 19.2.0
- TypeScript
- React Router DOM
- Tailwind CSS 3
- Radix UI components
- Axios (API calls)
- Lucide React (icons)

---

## Support

For issues or questions:
1. Check the [Common Issues](#common-issues--solutions) section
2. Review the Django logs in the backend terminal
3. Check the browser console for frontend errors
4. Ensure both servers are running without errors

---

## License

[Add your license information here]

---

## Contributors

[Add contributor information here]
