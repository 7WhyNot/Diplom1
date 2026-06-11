import { useState, useEffect, Suspense } from "react";
import { NavLink, Link, Outlet, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Scan,
  Home,
  FolderOpen,
  History,
  Settings,
  CircleHelp,
  PanelLeftClose,
  PanelLeftOpen,
  MessageSquarePlus,
  Pin,
  PinOff,
  Clock,
  ChevronRight,
  Loader2,
} from "lucide-react";
import ToastContainer from "../ui/Toast";
import FeedbackModal from "../ui/FeedbackModal";
import useSettingsStore, { useTranslation } from "../../store/useSettingsStore";
import useAppStore from "../../store/useAppStore";
import PageWrapper from "./PageWrapper";

function ContentLoader() {
  return (
    <div className="flex h-[50vh] items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
    </div>
  );
}

export default function MainLayout() {
  const { t } = useTranslation();
  const initTheme = useSettingsStore((s) => s.initTheme);
  const isSidebarCollapsed = useSettingsStore((s) => s.isSidebarCollapsed);
  const toggleSidebar = useSettingsStore((s) => s.toggleSidebar);
  const profile = useSettingsStore((s) => s.profile);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const location = useLocation();

  const projects = useAppStore((s) => s.projects);
  const fetchProjects = useAppStore((s) => s.fetchProjects);
  const pinnedIds = useAppStore((s) => s.pinnedProjectIds);
  const recentProjects = useAppStore((s) => s.recentProjects) || [];
  const togglePin = useAppStore((s) => s.togglePin);

  const isLoading = useAppStore((s) => s.isLoading);
  const hasFetchedProjects = useAppStore((s) => s.hasFetchedProjects);

  useEffect(() => {
    initTheme();
    if (!hasFetchedProjects && !isLoading) fetchProjects();
  }, [initTheme, hasFetchedProjects, isLoading, fetchProjects]);

  const TOP_NAV_ITEMS = [
    { to: "/", label: t("nav.home"), icon: Home, end: true },
    { to: "/projects", label: t("nav.projects"), icon: FolderOpen },
    { to: "/history", label: t("nav.history"), icon: History },
  ];

  const BOTTOM_NAV_ITEMS = [
    { to: "/settings", label: t("nav.settings"), icon: Settings },
    { to: "/help", label: t("nav.help"), icon: CircleHelp },
  ];

  const pinnedProjects = pinnedIds
    .map((id) => projects.find((p) => String(p.id) === String(id)))
    .filter(Boolean);

  const profileName = `${profile.firstName || ""} ${profile.lastName || ""}`.trim();
  const profileInitials =
    `${profile.firstName?.charAt(0) || ""}${profile.lastName?.charAt(0) || ""}`.toUpperCase() || "VR";

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 selection:bg-blue-500/30 dark:bg-slate-950 dark:text-slate-200">
      <aside
        className={`group fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-200 bg-white shadow-xl transition-all duration-300 dark:border-slate-800/50 dark:bg-slate-900 ${
          isSidebarCollapsed ? "w-16" : "w-64"
        }`}
      >
        <div
          className={`flex h-16 shrink-0 items-center border-b border-slate-200 dark:border-slate-800/40 ${
            isSidebarCollapsed ? "justify-center px-0" : "justify-between px-5"
          }`}
        >
          {!isSidebarCollapsed && (
            <Link to="/" className="flex items-center gap-2.5 overflow-hidden transition-opacity hover:opacity-90">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 shadow-lg shadow-blue-500/25">
                <Scan className="h-4 w-4 text-white" />
              </span>
              <span className="truncate bg-gradient-to-r from-slate-900 to-slate-600 bg-clip-text text-base font-bold tracking-tight text-transparent dark:from-white dark:to-slate-300">
                {t("nav.appName")}
              </span>
            </Link>
          )}
          {isSidebarCollapsed && (
            <Link to="/" className="flex items-center justify-center transition-opacity hover:opacity-90">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 shadow-lg shadow-blue-500/25">
                <Scan className="h-4 w-4 text-white" />
              </span>
            </Link>
          )}
          <button
            onClick={toggleSidebar}
            className={`flex shrink-0 items-center justify-center rounded-lg p-1.5 text-slate-500 transition-all hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white ${
              isSidebarCollapsed ? "hidden" : "block"
            }`}
            title={t("nav.collapse")}
          >
            <PanelLeftClose className="h-4.5 w-4.5" />
          </button>
        </div>

        {isSidebarCollapsed && (
          <div className="flex shrink-0 items-center justify-center border-b border-slate-200 py-3 dark:border-slate-800/40">
            <button
              onClick={toggleSidebar}
              className="flex items-center justify-center rounded-lg p-1.5 text-slate-500 transition-all hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white"
              title={t("nav.expand")}
            >
              <PanelLeftOpen className="h-4.5 w-4.5" />
            </button>
          </div>
        )}

        <nav className="flex-1 overflow-y-auto overflow-x-hidden p-3">
          <div className="space-y-1">
            {!isSidebarCollapsed && (
              <div className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {t("nav.mainMenu")}
              </div>
            )}
            {TOP_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  title={isSidebarCollapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `relative flex items-center rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200 ${
                      isSidebarCollapsed ? "justify-center" : "gap-3"
                    } ${
                      isActive
                        ? "text-blue-600 dark:text-white"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/40 dark:hover:text-slate-300"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          className="absolute inset-0 rounded-xl bg-blue-50/80 ring-1 ring-blue-100 dark:bg-slate-800/60 dark:ring-slate-700/50"
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.2 }}
                        />
                      )}
                      <span className="relative z-10 flex shrink-0 items-center justify-center">
                        <Icon className="h-4.5 w-4.5" />
                      </span>
                      {!isSidebarCollapsed && (
                        <>
                          <span className="relative z-10 truncate">{item.label}</span>
                          {isActive && (
                            <ChevronRight className="relative z-10 ml-auto h-3.5 w-3.5 shrink-0 text-blue-500 dark:text-slate-500" />
                          )}
                        </>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>

          {(pinnedProjects.length > 0 || recentProjects.length > 0) && (
            <div className="my-4 border-t border-slate-200 dark:border-slate-800/40" />
          )}

          {pinnedProjects.length > 0 && (
            <div className="mb-4 space-y-1">
              {!isSidebarCollapsed && (
                <div className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {t("nav.pinned")}
                </div>
              )}
              {pinnedProjects.map((project) => (
                <div key={project.id} className="group/pin relative">
                  <NavLink
                    to={`/project/${project.id}`}
                    title={isSidebarCollapsed ? project.name : undefined}
                    className={({ isActive }) =>
                      `relative flex items-center rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200 ${
                        isSidebarCollapsed ? "justify-center" : "gap-3"
                      } ${
                        isActive
                          ? "text-blue-600 dark:text-white"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/40 dark:hover:text-slate-300"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <motion.span
                            className="absolute inset-0 rounded-xl bg-blue-50/80 ring-1 ring-blue-100 dark:bg-slate-800/60 dark:ring-slate-700/50"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.2 }}
                          />
                        )}
                        <span className="relative z-10 flex shrink-0 items-center justify-center text-blue-500/70 dark:text-blue-400/70">
                          <Pin className="h-4 w-4" fill="currentColor" />
                        </span>
                        {!isSidebarCollapsed && (
                          <span className="relative z-10 truncate">{project.name}</span>
                        )}
                      </>
                    )}
                  </NavLink>
                  {!isSidebarCollapsed && (
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        togglePin(project.id);
                      }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 opacity-0 transition-opacity hover:bg-slate-200 group-hover/pin:opacity-100 dark:hover:bg-slate-700"
                      title={t("nav.unpinProject")}
                    >
                      <PinOff className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="space-y-1">
            {!isSidebarCollapsed && (
              <div className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {t("nav.recent")}
              </div>
            )}
            {recentProjects.length === 0 && !isSidebarCollapsed ? (
              <div className="px-3 py-2 text-xs text-slate-400 dark:text-slate-500">
                {t("nav.noProjects")}
              </div>
            ) : null}
            {recentProjects.map((project) => {
              const isPinned = pinnedIds.some((id) => String(id) === String(project.id));
              if (isPinned) return null;
              return (
                <div key={project.id} className="group/pin relative">
                  <NavLink
                    to={`/project/${project.id}`}
                    title={isSidebarCollapsed ? project.name : undefined}
                    className={({ isActive }) =>
                      `relative flex items-center rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200 ${
                        isSidebarCollapsed ? "justify-center" : "gap-3"
                      } ${
                        isActive
                          ? "text-blue-600 dark:text-white"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/40 dark:hover:text-slate-300"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <motion.span
                            className="absolute inset-0 rounded-xl bg-blue-50/80 ring-1 ring-blue-100 dark:bg-slate-800/60 dark:ring-slate-700/50"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.2 }}
                          />
                        )}
                        {isSidebarCollapsed ? (
                          <span className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-200 text-[10px] font-bold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                            {project.name.substring(0, 2)}
                          </span>
                        ) : (
                          <span className="relative z-10 flex shrink-0 items-center justify-center text-slate-400">
                            <Clock className="h-4 w-4" />
                          </span>
                        )}
                        {!isSidebarCollapsed && (
                          <motion.span
                            initial={{ opacity: 0, width: 0 }}
                            animate={{ opacity: 1, width: "auto" }}
                            exit={{ opacity: 0, width: 0 }}
                            className="relative z-10 truncate"
                          >
                            {project.name}
                          </motion.span>
                        )}
                      </>
                    )}
                  </NavLink>
                  {!isSidebarCollapsed && (
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        togglePin(project.id);
                      }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 opacity-0 transition-opacity hover:bg-slate-200 group-hover/pin:opacity-100 dark:hover:bg-slate-700"
                      title={t("nav.pinProject")}
                    >
                      <Pin className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </nav>

        <div className="flex flex-col gap-1 border-t border-slate-200 p-3 dark:border-slate-800/40">
          {BOTTOM_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={isSidebarCollapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `relative flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                    isSidebarCollapsed ? "justify-center" : "gap-3"
                  } ${
                    isActive
                      ? "text-blue-600 dark:text-white"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/40 dark:hover:text-slate-300"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        className="absolute inset-0 rounded-xl bg-blue-50/80 ring-1 ring-blue-100 dark:bg-slate-800/60 dark:ring-slate-700/50"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.2 }}
                      />
                    )}
                    <span className="relative z-10 flex shrink-0 items-center justify-center">
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    {!isSidebarCollapsed && (
                      <span className="relative z-10 truncate">{item.label}</span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}

          <button
            onClick={() => setFeedbackOpen(true)}
            title={isSidebarCollapsed ? t("nav.feedback") : undefined}
            className={`flex items-center rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-all duration-200 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/40 dark:hover:text-slate-300 ${
              isSidebarCollapsed ? "justify-center" : "gap-3 w-full"
            }`}
          >
            <span className="flex shrink-0 items-center justify-center">
              <MessageSquarePlus className="h-4.5 w-4.5" />
            </span>
            {!isSidebarCollapsed && <span className="truncate">{t("nav.feedback")}</span>}
          </button>
        </div>

        <div className="border-t border-slate-200 p-3 dark:border-slate-800/40">
          <Link
            to="/profile"
            title={isSidebarCollapsed ? t("nav.profile") : undefined}
            className={`flex items-center rounded-xl transition-all hover:bg-slate-100 dark:hover:bg-slate-800/40 ${
              isSidebarCollapsed ? "justify-center p-0 py-1" : "gap-3 p-1.5"
            }`}
          >
            <div className={`flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${profile.avatarGradient || "from-blue-500 to-violet-600"} text-sm font-bold text-white shadow-md ${isSidebarCollapsed ? 'h-9 w-9' : 'h-10 w-10'}`}>
              {profileInitials}
            </div>
            {!isSidebarCollapsed && (
              <>
                <div className="flex flex-col truncate">
                  <span className="truncate text-sm font-bold text-slate-900 dark:text-white">
                    {profileName || t("nav.profile")}
                  </span>
                  <span className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                    {profile.role || t("settings.roleValue")}
                  </span>
                </div>
                <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-slate-400" />
              </>
            )}
          </Link>
        </div>
      </aside>

      <div
        className={`flex min-h-screen flex-1 flex-col transition-all duration-300 ${
          isSidebarCollapsed ? "pl-16" : "pl-64"
        }`}
      >
        <header className="sticky top-0 z-30 flex h-16 items-center border-b border-slate-200 bg-white/95 px-8 backdrop-blur dark:border-slate-800/50 dark:bg-slate-900/95">
          <div className="ml-auto flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/30" />
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t("nav.systemActive")}
            </span>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Suspense fallback={<ContentLoader />}>
              <PageWrapper key={location.pathname}>
                <Outlet />
              </PageWrapper>
            </Suspense>
          </div>
        </main>
      </div>

      <ToastContainer />
      <FeedbackModal isOpen={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
    </div>
  );
}
