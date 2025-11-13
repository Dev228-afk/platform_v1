# VigilZone - Quick Start

A surveillance detection system with Django backend and React frontend.

## Quick Setup

### Prerequisites
- Python 3.11+
- Node.js 16+
- npm

---

## 1. Backend Setup

```bash
# Navigate to backend
cd backend

# Create and activate virtual environment
python3.11 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install --upgrade pip
pip install -r requirements.txt

# Setup environment and database
cd server
cp .env.example .env
python manage.py migrate
python manage.py createsuperuser

# Start server
python manage.py runserver
```

**Backend runs at:** http://127.0.0.1:8000

---

## 2. Frontend Setup

Open a **new terminal**:

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install --legacy-peer-deps

# Setup environment
cp .env.example .env

# Start server
npm start
```

**Frontend runs at:** http://localhost:3000

---

## Default Configuration

### Backend (.env)
```env
DJANGO_DEBUG=1
```

### Frontend (.env)
```env
REACT_APP_API_BASE=http://localhost:8000/api
REACT_APP_TENANT_ID=1
```

---

## Usage

1. Open http://localhost:3000
2. Create an account or login with your superuser credentials
3. Access the dashboard

**Admin Panel:** http://127.0.0.1:8000/admin

---

## Troubleshooting

### Clear and reinstall frontend dependencies:
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

### Reset database:
```bash
cd backend/server
rm db.sqlite3
python manage.py migrate
python manage.py createsuperuser
```

---

For detailed setup instructions, see [SETUP.md](./SETUP.md)
