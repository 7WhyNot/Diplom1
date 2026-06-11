import { lazy, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import MainLayout from "./components/layout/MainLayout";

const importHome = () => import("./pages/Home");
const importDashboard = () => import("./pages/Dashboard");
const importProjectDetails = () => import("./pages/ProjectDetails");
const importRunReport = () => import("./pages/RunReport");
const importHistory = () => import("./pages/History");
const importSettings = () => import("./pages/Settings");
const importHelp = () => import("./pages/Help");
const importProfile = () => import("./pages/Profile");

const Home = lazy(importHome);
const Dashboard = lazy(importDashboard);
const ProjectDetails = lazy(importProjectDetails);
const RunReport = lazy(importRunReport);
const History = lazy(importHistory);
const SettingsPage = lazy(importSettings);
const HelpPage = lazy(importHelp);
const Profile = lazy(importProfile);

function preloadPages() {
  [
    importDashboard,
    importProjectDetails,
    importRunReport,
    importHistory,
    importSettings,
    importHelp,
    importProfile,
  ].forEach((load) => load());
}

export default function App() {
  useEffect(() => {
    const timer = setTimeout(preloadPages, 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<Dashboard />} />
        <Route path="/project/:id" element={<ProjectDetails />} />
        <Route path="/run/:id" element={<RunReport />} />
        <Route path="/history" element={<History />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/help" element={<HelpPage />} />
        <Route path="/profile" element={<Profile />} />
      </Route>
    </Routes>
  );
}
