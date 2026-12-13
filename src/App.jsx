import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./routes/ProtectedRoute";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";

// Lazy loading + code splitting: each page is downloaded only when first opened.
const Home = lazy(() => import("./pages/Home"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Resume = lazy(() => import("./pages/Resume"));
const Portfolio = lazy(() => import("./pages/Portfolio"));
const ProjectDetail = lazy(() => import("./pages/ProjectDetail"));
const FormMaker = lazy(() => import("./pages/FormMaker"));
const Github = lazy(() => import("./pages/Github"));

export default function App() {
  return (
    <Suspense fallback={<p className="center muted">Loading…</p>}>
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* Everything below needs sign-in, so the login page is shown first. */}
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="resume" element={<Resume />} />
            <Route path="portfolio">
              <Route index element={<Portfolio />} />
              <Route path=":projectId" element={<ProjectDetail />} />
            </Route>
            <Route path="forms" element={<FormMaker />} />
            <Route path="github" element={<Github />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
