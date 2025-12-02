// src/layouts/EditorLayout.jsx
import React from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  LogOut,
  Newspaper,
  User,
} from "lucide-react";

export default function EditorLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const menu = [
    { label: "Dashboard Overview", icon: LayoutDashboard, path: "/editor/dashboard" },
    { label: "Create New Story", icon: PlusCircle, path: "/editor/new" },
    { label: "My Articles", icon: FileText, path: "/editor/articles" },
    { label: "Profile", icon: User, path: "/editor/profile" }, // 👈 new
  ];

  const isActive = (path) => location.pathname.startsWith(path);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const getSubtitle = () => {
    if (location.pathname.startsWith("/editor/new"))
      return "Draft and submit a new story for review.";
    if (location.pathname.startsWith("/editor/articles"))
      return "View and manage all articles you have created.";
    if (location.pathname.startsWith("/editor/guidelines"))
      return "Review editorial rules and best practices.";
    if (location.pathname.startsWith("/editor/profile"))
      return "Update your personal information and password.";
    return "Manage and publish the latest stories for News One.";
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* SIDEBAR */}
      <aside className="hidden md:flex flex-col w-64 bg-white shadow-lg">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-600">
            <Newspaper size={20} />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">News One</p>
            <p className="text-xs text-slate-400">Editor Panel</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {menu.map(({ label, icon: Icon, path }) => (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition ${
                isActive(path)
                  ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon
                size={16}
                className={isActive(path) ? "text-white" : "text-slate-400"}
              />
              {label}
            </button>
          ))}
        </nav>

        <div className="px-3 pb-4 border-t border-slate-100 pt-3">
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-slate-600 hover:bg-slate-100 transition"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN AREA */}
      <main className="flex-1 flex flex-col">
        {/* TOP GRADIENT NAV BAR */}
        <header className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-5 md:px-10 py-5 shadow-md flex items-center justify-between">
          <div>
            <h1 className="text-xl md:text-2xl font-semibold">
              Welcome back, {user.name || "Editor"}
            </h1>
            <p className="text-xs md:text-sm text-indigo-100 mt-1">
              {getSubtitle()}
            </p>
          </div>

          <div className="hidden md:flex items-center gap-3 bg-white/10 rounded-full px-3 py-1.5">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <User size={16} />
            </div>
            <div className="text-right">
              <p className="text-xs font-medium">
                {user.name || "Editor"}
              </p>
              <p className="text-[11px] text-indigo-100 break-all">
                {user.email || "editor@newsone.live"}
              </p>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="px-5 md:px-10 py-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
