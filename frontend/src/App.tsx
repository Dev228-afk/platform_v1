import { Routes, Route, Navigate } from 'react-router-dom';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import Incidents from '@/pages/Incidents';
import IncidentDetails from '@/pages/IncidentDetails';
import Entities from '@/pages/Entities';
import Community from '@/pages/Community';
import Reports from '@/pages/Reports';
import Cameras from '@/pages/Cameras';
import Settings from '@/pages/Settings';
import TestFriendlyAI from '@/pages/TestFriendlyAI';
import TestVideoAI from '@/pages/TestVideoAI';
import NotFound from '@/pages/not-found';
import NavBar from '@/components/NavBar';

// Auth context - check if user is authenticated
const isAuthenticated = () => {
  return localStorage.getItem('access_token') !== null;
};

// Protected Route component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  if (!isAuthenticated()) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}

// Authenticated Layout with NavBar
function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <NavBar />
      <main>{children}</main>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <AuthenticatedLayout>
              <Dashboard />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/incidents"
        element={
          <ProtectedRoute>
            <AuthenticatedLayout>
              <Incidents />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/incidents/:id"
        element={
          <ProtectedRoute>
            <AuthenticatedLayout>
              <IncidentDetails />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/entities"
        element={
          <ProtectedRoute>
            <AuthenticatedLayout>
              <Entities />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/community"
        element={
          <ProtectedRoute>
            <AuthenticatedLayout>
              <Community />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedRoute>
            <AuthenticatedLayout>
              <Reports />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/cameras"
        element={
          <ProtectedRoute>
            <AuthenticatedLayout>
              <Cameras />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <AuthenticatedLayout>
              <Settings />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/test-friendly-ai"
        element={
          <ProtectedRoute>
            <AuthenticatedLayout>
              <TestFriendlyAI />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/test-video-ai"
        element={
          <ProtectedRoute>
            <AuthenticatedLayout>
              <TestVideoAI />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
