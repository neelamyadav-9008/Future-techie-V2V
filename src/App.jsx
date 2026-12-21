import { lazy, Suspense } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { MotionConfig } from "framer-motion";

import LandingPage from "./pages/LandingPage.jsx";
import { ScrollProgressBar, SmoothScrollManager } from "./components/MotionPrimitives.jsx";

const Login = lazy(() => import("./pages/login.jsx"));
const Signup = lazy(() => import("./pages/signup.jsx"));
const Dashboard = lazy(() => import("./pages/dashboard.jsx"));
const MapPage = lazy(() => import("./pages/MapPage.jsx"));
const Reports = lazy(() => import("./pages/Reports.jsx"));
const Emergency = lazy(() => import("./pages/Emergency.jsx"));
const Profile = lazy(() => import("./pages/Profile.jsx"));
const Settings = lazy(() => import("./pages/Settings.jsx"));
const NotFound = lazy(() => import("./pages/NotFound.jsx"));
const SafeRoute = lazy(() => import("./pages/saferoute.jsx"));

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fffbf9] text-sm font-medium text-[#5d5164]">
      Loading She Shield...
    </div>
  );
}

function App() {
  const location = useLocation();

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollManager routeKey={location.pathname} />
      <ScrollProgressBar />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/emergency" element={<Emergency />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/safe-route" element={<SafeRoute />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </MotionConfig>
  );
}

export default App;
