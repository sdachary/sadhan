import { Routes, Route } from "react-router-dom";
import { RequireAuth } from "@/RequireAuth";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import ResetPassword from "@/pages/ResetPassword";
import VerifyEmail from "@/pages/VerifyEmail";
import Dashboard from "@/pages/Dashboard";
import Jobs from "@/pages/Jobs";
import JobDetail from "@/pages/JobDetail";
import Applications from "@/pages/Applications";
import Apply from "@/pages/Apply";
import CV from "@/pages/CV";
import Onboarding from "@/pages/Onboarding";
import LearningPlans from "@/pages/LearningPlans";
import LearningPlanDetail from "@/pages/LearningPlanDetail";
import Settings from "@/pages/Settings";
import Guide from "@/pages/Guide";
import Privacy from "@/pages/Privacy";
import Terms from "@/pages/Terms";
import Security from "@/pages/Security";
import Session from "@/pages/Session";

export default function App() {
  return (
    <RequireAuth>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/jobs/:id" element={<JobDetail />} />
        <Route path="/applications" element={<Applications />} />
        <Route path="/apply" element={<Apply />} />
        <Route path="/cv" element={<CV />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/learning-plans" element={<LearningPlans />} />
        <Route path="/learning-plans/:id" element={<LearningPlanDetail />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/guide" element={<Guide />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/security" element={<Security />} />
        <Route path="/auth/v2/session" element={<Session />} />
      </Routes>
    </RequireAuth>
  );
}
