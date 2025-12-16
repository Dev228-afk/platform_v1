# Platform V1 - Secure Cloud Intelligence

A comprehensive cloud-based surveillance and intelligence platform combining Django REST backend with React frontend for community security monitoring.

## 🏗️ Architecture

```
platform_V_1/
├── backend/
│   └── server/               # Django REST API
│       ├── api/              # API endpoints and views
│       ├── server/           # Django settings and configuration
│       └── manage.py
├── frontend/                 # React + Vite application
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Page components
│   │   ├── lib/              # Utilities and API helpers
│   │   └── hooks/            # Custom React hooks
│   └── vite.config.ts
└── README.md
```

## 🛠️ Tech Stack

### Backend
- **Django 5.2.8** - Web framework
- **Django REST Framework 3.16.1** - REST API
- **Simple JWT** - JWT authentication
- **SQLite** - Database (development)
- **CORS Headers** - Cross-origin requests

### Frontend
- **React 18.3.1** - UI library
- **Vite 5.4.21** - Build tool
- **TypeScript** - Type safety
- **Tailwind CSS 3.4.17** - Styling
- **Radix UI** - Accessible component primitives
- **TanStack React Query** - Data fetching
- **React Router DOM 6** - Client-side routing

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- npm or pnpm

### 1. Backend Setup

```bash
# Navigate to backend
cd platform_V_1/backend/server

# Create virtual environment
python3 -m venv .venv

# Activate virtual environment
source .venv/bin/activate  # macOS/Linux
# OR
.venv\Scripts\activate     # Windows

# Install dependencies
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers

# Run migrations
python manage.py migrate

# Create superuser (optional)
python manage.py createsuperuser

# Start server
python manage.py runserver
```

Backend will be available at: `http://127.0.0.1:8000/`

### 2. Frontend Setup

```bash
# Navigate to frontend
cd platform_V_1/frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will be available at: `http://localhost:3000/`

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/token/` | Obtain JWT token (login) |
| POST | `/api/auth/refresh/` | Refresh access token |
| POST | `/api/auth/register/` | Register new user |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/summary/` | Get dashboard statistics |

### Incidents
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/incidents/` | List all incidents |
| GET | `/api/incidents/{id}/` | Get incident details |
| POST | `/api/incidents/` | Create new incident |

### Admin
- Django Admin: `http://127.0.0.1:8000/admin/`

## 🔐 Authentication

The platform uses JWT (JSON Web Tokens) for authentication:

1. **Login**: POST to `/api/auth/token/` with `username` and `password`
2. **Response**: Returns `access` and `refresh` tokens
3. **Usage**: Include `Authorization: Bearer <access_token>` in requests
4. **Refresh**: When access token expires, use refresh token at `/api/auth/refresh/`

### Example Login Request
```javascript
const response = await fetch('/api/auth/token/', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username: 'user', password: 'pass' })
});
const { access, refresh } = await response.json();
```

## 🎨 Frontend Pages

| Route | Page | Description |
|-------|------|-------------|
| `/` | Login | User authentication |
| `/dashboard` | Dashboard | Main overview with statistics |
| `/incidents` | Incidents | List and manage incidents |
| `/incidents/:id` | Incident Details | View specific incident |
| `/entities` | Entities | Manage tracked entities |
| `/community` | Community | Community features |
| `/cameras` | Cameras | Camera management |
| `/reports` | Reports | Generate and view reports |
| `/settings` | Settings | User and system settings |

## 🔧 Development

### Running Both Servers

**Terminal 1 - Backend:**
```bash
cd platform_V_1/backend/server
source .venv/bin/activate
python manage.py runserver
```

**Terminal 2 - Frontend:**
```bash
cd platform_V_1/frontend
npm run dev
```

### Vite Proxy Configuration

The frontend is configured to proxy API requests to the Django backend:

```typescript
// vite.config.ts
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://localhost:8000',
      changeOrigin: true,
    },
  },
}
```

## 📦 Building for Production

### Frontend Build
```bash
cd frontend
npm run build
```

Build output will be in `frontend/dist/`

### Backend Production
Configure Django settings for production:
- Set `DEBUG = False`
- Configure proper database (PostgreSQL recommended)
- Set `ALLOWED_HOSTS`
- Configure static files serving

## 🤝 Contributing

1. Create a feature branch from `main`
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📄 License

MIT License - See LICENSE file for details
