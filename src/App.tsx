import { Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAuth } from '@/context/AuthContext';
import { LoginPage } from '@/pages/Login';
import { DashboardPage } from '@/pages/Dashboard';
import { OnboardingPage } from '@/pages/Onboarding';
import { PeoplePage } from '@/pages/People';
import { ProjectsPage } from '@/pages/Projects';
import { TasksPage } from '@/pages/Tasks';
import { CalendarPage } from '@/pages/Calendar';
import { AttendancePage } from '@/pages/Attendance';
import { ResourcesPage } from '@/pages/Resources';
import { ReportsPage } from '@/pages/Reports';
import { AssistantPage } from '@/pages/Assistant';
import { AdminPage } from '@/pages/Admin';
import { NotFoundPage } from '@/pages/NotFound';

function ProtectedLayout() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <div className="flex flex-col items-center gap-3 text-ink-500">
          <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
          <p className="text-sm">Opening the portal…</p>
        </div>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <AppShell />;
}

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/people" element={<PeoplePage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/tasks" element={<TasksPage />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/attendance" element={<AttendancePage />} />
        <Route path="/resources" element={<ResourcesPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/ai" element={<AssistantPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
