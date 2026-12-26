import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import { RequireAuth, RequireRole } from "./components/ProtectedRoute.jsx";
import Home from "./pages/Home.jsx";
import Jobs from "./pages/Jobs.jsx";
import JobDetail from "./pages/JobDetail.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import EmployerDashboard from "./pages/EmployerDashboard.jsx";
import JobForm from "./pages/JobForm.jsx";
import JobApplicants from "./pages/JobApplicants.jsx";
import Profile from "./pages/Profile.jsx";
import NotFound from "./pages/NotFound.jsx";

export default function App() {
  return (
    <div className="app-shell">
      <ScrollToTop />
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetail />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          <Route
            path="/dashboard"
            element={
              <RequireRole role="seeker">
                <Dashboard />
              </RequireRole>
            }
          />

          <Route
            path="/employer"
            element={
              <RequireRole role="employer">
                <EmployerDashboard />
              </RequireRole>
            }
          />
          <Route
            path="/employer/jobs/new"
            element={
              <RequireRole role="employer">
                <JobForm />
              </RequireRole>
            }
          />
          <Route
            path="/employer/jobs/:id/edit"
            element={
              <RequireRole role="employer">
                <JobForm />
              </RequireRole>
            }
          />
          <Route
            path="/employer/jobs/:id/applications"
            element={
              <RequireRole role="employer">
                <JobApplicants />
              </RequireRole>
            }
          />

          <Route
            path="/profile"
            element={
              <RequireAuth>
                <Profile />
              </RequireAuth>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
