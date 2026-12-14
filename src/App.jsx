import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import { useStudio } from './context/StudioContext';

// Route-level lazy loading keeps the initial application bundle smaller.
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Identity = lazy(() => import('./pages/Identity'));
const Resume = lazy(() => import('./pages/Resume'));
const Portfolio = lazy(() => import('./pages/Portfolio'));
const Forms = lazy(() => import('./pages/Forms'));
const Github = lazy(() => import('./pages/Github'));
const NotFound = lazy(() => import('./pages/NotFound'));
const PublicForm = lazy(() => import('./pages/PublicForm'));

function ProtectedLayout() {
  const { authUser } = useStudio();
  return authUser ? <Layout /> : <Navigate to="/login" replace />;
}

export default function App() {
  const { authUser } = useStudio();
  return <Suspense fallback={<main className="page-loading" role="status">Loading your workspace…</main>}>
    <Routes>
      <Route path="/login" element={authUser ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/form/:formId" element={<PublicForm />} />
      <Route element={<ProtectedLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/identity" element={<Identity />} />
        <Route path="/resume" element={<Resume />} />
        <Route path="/portfolio" element={<Portfolio />} />
        <Route path="/forms" element={<Forms />} />
        <Route path="/github" element={<Github />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  </Suspense>;
}
