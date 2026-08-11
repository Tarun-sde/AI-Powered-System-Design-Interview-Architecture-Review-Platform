import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/auth/auth-context';
import { AuthPage } from '@/pages/auth-page';
import { EditorPage } from '@/pages/editor-page';
import { ProjectPage } from '@/pages/project-page';
import { ProjectsPage } from '@/pages/projects-page';

/** Blocks render until the silent refresh settles, so a reload doesn't flash the login page. */
function RequireAuth() {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-6 text-sm text-muted">Loading…</p>;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

function PublicOnly({ mode }: { mode: 'login' | 'signup' }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-6 text-sm text-muted">Loading…</p>;
  return user ? <Navigate to="/projects" replace /> : <AuthPage mode={mode} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<PublicOnly mode="login" />} />
          <Route path="/signup" element={<PublicOnly mode="signup" />} />
          <Route element={<RequireAuth />}>
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:projectId" element={<ProjectPage />} />
            <Route path="/diagrams/:diagramId" element={<EditorPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/projects" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
