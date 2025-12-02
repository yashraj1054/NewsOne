// src/pages/AdminDashboard.jsx
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Newspaper,
  LayoutDashboard,
  Users,
  FileText,
  LogOut,
  Settings,
  Search,
} from "lucide-react";
import AdminArticleModal from "../components/AdminArticleModal";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [overview, setOverview] = useState({
    totalEditors: 0,
    totalArticles: 0,
    publishedArticles: 0,
    draftArticles: 0,
    pendingReviews: 0,
  });

  const [editors, setEditors] = useState([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");

  // Recent published & modal state
  const [recentArticles, setRecentArticles] = useState([]);
  const [recentLoading, setRecentLoading] = useState(true);
  const [selectedArticleId, setSelectedArticleId] = useState(null);

  const topRef = useRef(null);
  const editorsRef = useRef(null);
  const articlesRef = useRef(null);
  const settingsRef = useRef(null);

  useEffect(() => {
    if (!token) return;

    const load = async () => {
      try {
        const [overviewRes, editorsRes] = await Promise.all([
          fetch("https://news-one-backend.vercel.app/api/admin/overview", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("https://news-one-backend.vercel.app/api/admin/editors?limit=20", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const overviewData = overviewRes.ok ? await overviewRes.json() : null;
        const editorsData = editorsRes.ok ? await editorsRes.json() : null;

        if (overviewData) setOverview(overviewData);
        if (editorsData?.editors) setEditors(editorsData.editors);
      } catch (err) {
        console.error(err);
        setError("Failed to load admin data");
      } finally {
        setLoading(false);
      }
    };

    const loadRecentArticles = async () => {
      try {
        const res = await fetch(
          "https://news-one-backend.vercel.app/api/admin/articles?status=published&limit=5",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const data = await res.json();
        if (res.ok && data.articles) {
          setRecentArticles(data.articles);
        }
      } catch (err) {
        console.error("Failed to load recent articles", err);
      } finally {
        setRecentLoading(false);
      }
    };

    load();
    loadRecentArticles();
  }, [token]);

  const handleCreateEditor = async (e) => {
    e.preventDefault();
    setCreateError("");
    setCreateSuccess("");

    if (!name || !email || !password) {
      setCreateError("Please fill all fields.");
      return;
    }

    try {
      const res = await fetch("https://news-one-backend.vercel.app/api/admin/editors", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setCreateError(data.message || "Failed to create editor");
        return;
      }

      setCreateSuccess("Editor created successfully.");
      setName("");
      setEmail("");
      setPassword("");

      if (data.editor) {
        setEditors((prev) => [data.editor, ...prev]);
      }

      setOverview((prev) => ({
        ...prev,
        totalEditors: (prev.totalEditors || 0) + 1,
      }));
    } catch (err) {
      console.error(err);
      setCreateError("Something went wrong. Please try again.");
    }
  };

  const formatDate = (value) => {
    if (!value) return "-";
    const d = new Date(value);
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const filteredEditors = editors.filter((ed) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      (ed.name || "").toLowerCase().includes(term) ||
      (ed.email || "").toLowerCase().includes(term)
    );
  });

  const scrollTo = (ref) => {
    if (ref && ref.current) {
      ref.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* LEFT SIDEBAR */}
      <aside className="hidden md:flex flex-col w-64 bg-white shadow-lg">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-600">
            <Newspaper size={20} />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">News One</p>
            <p className="text-xs text-slate-400">Admin Panel</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          <button
            type="button"
            onClick={() => scrollTo(topRef)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-sm"
          >
            <LayoutDashboard size={16} className="text-white" />
            Dashboard Overview
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin/editors")}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-600 hover:bg-slate-100 transition"
          >
            <Users size={16} className="text-slate-400" />
            Editors
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin/articles")}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-600 hover:bg-slate-100 transition"
          >
            <FileText size={16} className="text-slate-400" />
            Articles
          </button>

          {/* <button
            type="button"
            onClick={() => scrollTo(settingsRef)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-600 hover:bg-slate-100 transition"
          >
            <Settings size={16} className="text-slate-400" />
            Settings
          </button> */}
        </nav>

        <div className="px-3 pb-4 border-t border-slate-100 pt-3 text-xs">
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              window.location.href = "/";
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-slate-600 hover:bg-slate-100 transition"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN AREA */}
      <main className="flex-1 flex flex-col">
        {/* TOP PURPLE BAR */}
        <header
          ref={topRef}
          className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-6 md:px-10 py-5 shadow-md flex items-center justify-between"
        >
          <div>
            <h1 className="text-xl md:text-2xl font-semibold">
              Welcome, Super Admin
            </h1>
            <p className="text-xs md:text-sm text-indigo-100 mt-1">
              Manage editors, articles and settings for News One.
            </p>
          </div>

          <div className="hidden md:flex items-center gap-3 bg-white/10 rounded-full px-3 py-1.5">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <Users size={16} />
            </div>
            <div className="text-right">
              <p className="text-xs font-medium">
                {user.name || "Super Admin"}
              </p>
              <p className="text-[11px] text-indigo-100 break-all">
                {user.email || "admin@newsone.live"}
              </p>
            </div>
          </div>
        </header>

        {/* INNER CONTENT */}
        <div className="px-6 md:px-10 py-6 space-y-6">
          {/* Top cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Total Editors */}
            <div className="bg-white rounded-2xl shadow-sm p-4">
              <p className="text-xs text-slate-500 mb-1">Total Editors</p>
              <p className="text-2xl font-semibold text-slate-900 mb-0.5">
                {overview.totalEditors}
              </p>
              <p className="text-[11px] text-slate-400">
                Active editorial accounts
              </p>
            </div>

            {/* Published Articles */}
            <div className="bg-white rounded-2xl shadow-sm p-4">
              <p className="text-xs text-slate-500 mb-1">Published Articles</p>
              <p className="text-2xl font-semibold text-slate-900 mb-0.5">
                {overview.publishedArticles}
              </p>
              <p className="text-[11px] text-slate-400">Across all sections</p>
            </div>

            {/* Draft Articles - NEW CARD */}
            <div className="bg-white rounded-2xl shadow-sm p-4">
              <p className="text-xs text-slate-500 mb-1">Draft Articles</p>
              <p className="text-2xl font-semibold text-slate-900 mb-0.5">
                {overview.draftArticles}
              </p>
              <p className="text-[11px] text-slate-400">
                Articles still in progress
              </p>
            </div>

            {/* Pending Reviews */}
            <div className="bg-white rounded-2xl shadow-sm p-4">
              <p className="text-xs text-slate-500 mb-1">Pending Reviews</p>
              <p className="text-2xl font-semibold text-slate-900 mb-0.5">
                {overview.pendingReviews || 0}
              </p>
              <p className="text-[11px] text-slate-400">
                Articles waiting approval
              </p>
            </div>
          </div>

          {/* Search row (full width now) */}
          <div className="w-full">
            <div className="border border-slate-200 flex items-center gap-2 rounded-full px-3 py-2 bg-white shadow-sm">
              <Search size={16} className="text-slate-400" />
              <input
                type="text"
                placeholder="Search editors or article"
                className="flex-1 text-xs outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <p className="text-[11px] text-red-700 bg-red-50 border border-red-100 px-3 py-2 rounded">
              {error}
            </p>
          )}

          {/* Middle row: Recent Articles + Create editor */}
          <div
            ref={articlesRef}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Recent Articles card */}
            <section className="lg:col-span-2 bg-white rounded-2xl shadow-sm p-5">
              <h2 className="text-sm font-semibold text-slate-800 mb-3">
                Recent Articles Published by Editors
              </h2>

              {recentLoading ? (
                <p className="text-xs text-slate-500">
                  Loading recent articles...
                </p>
              ) : recentArticles.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No published articles yet.
                </p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {recentArticles.map((a) => (
                    <li
                      key={a._id}
                      onClick={() => setSelectedArticleId(a._id)}
                      className="flex justify-between items-center p-2 rounded-lg border border-slate-100 hover:bg-slate-50 cursor-pointer transition"
                    >
                      <div className="flex-1 pr-3">
                        <p className="font-medium text-slate-900 line-clamp-1">
                          {a.title}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          by {a.author?.name || "Unknown"} •{" "}
                          {formatDate(a.publishedAt)}
                        </p>
                      </div>
                      <span className="text-[10px] px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">
                        Published
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Create New Editor card */}
            <section className="bg-white rounded-2xl shadow-sm p-5">
              <h2 className="text-sm font-semibold text-slate-800 mb-2">
                Create New Editor
              </h2>
              <p className="text-[11px] text-slate-500 mb-3">
                Add a new editor account. Share the credentials securely with
                your team member.
              </p>

              {createSuccess && (
                <p className="mb-2 text-[11px] text-green-700 bg-green-50 border border-green-100 px-3 py-1.5 rounded">
                  {createSuccess}
                </p>
              )}
              {createError && (
                <p className="mb-2 text-[11px] text-red-700 bg-red-50 border border-red-100 px-3 py-1.5 rounded">
                  {createError}
                </p>
              )}

              <form onSubmit={handleCreateEditor} className="space-y-3 text-xs">
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                    placeholder="Enter full name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                    placeholder="editor@newsone.live"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">
                    Password
                  </label>
                  <input
                    type="text"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                    placeholder="Initial password"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full mt-1 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-xs font-semibold py-2.5 shadow-sm hover:shadow-md transition"
                >
                  + Create Editor
                </button>
              </form>
            </section>
          </div>

          {/* Bottom row: Editors table + Admin notes */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Editors table */}
            <section
              ref={editorsRef}
              className="lg:col-span-2 bg-white rounded-2xl shadow-sm p-5"
            >
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-semibold text-slate-800">
                  Editors
                </h2>
                <p className="text-[11px] text-slate-400">
                  Showing {filteredEditors.length} of {editors.length}
                </p>
              </div>

              {loading ? (
                <p className="text-xs text-slate-500">Loading editors...</p>
              ) : editors.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No editors yet. Create one from the form on the right.
                </p>
              ) : filteredEditors.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No editors match &quot;{searchTerm}&quot;.
                </p>
              ) : (
                <div className="overflow-x-auto mt-2">
                  <table className="min-w-full text-xs">
                    <thead>
                      <tr className="text-left text-slate-400 border-b border-slate-100">
                        <th className="pb-2 pr-4">Name</th>
                        <th className="pb-2 pr-4">Email</th>
                        <th className="pb-2 pr-4">Status</th>
                        <th className="pb-2">Joined</th>
                      </tr>
                    </thead>
                    <tbody className="text-slate-700">
                      {filteredEditors.map((ed) => (
                        <tr key={ed._id} className="border-b border-slate-100">
                          <td className="py-2 pr-4">{ed.name}</td>
                          <td className="py-2 pr-4 break-all max-w-[180px]">
                            {ed.email}
                          </td>
                          <td className="py-2 pr-4">
                            <span className="text-[11px] font-medium text-emerald-600">
                              Active
                            </span>
                          </td>
                          <td className="py-2 text-slate-400">
                            {formatDate(ed.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Admin notes */}
            <section
              ref={settingsRef}
              className="bg-white rounded-2xl shadow-sm p-5"
            >
              <h2 className="text-sm font-semibold text-slate-800 mb-2">
                Admin Notes
              </h2>
              <ul className="list-disc list-inside text-xs text-slate-600 space-y-1.5">
                <li>Only you (admin) can create editor accounts.</li>
                <li>
                  Editors can log in and manage articles but not other users.
                </li>
                <li>
                  Plan: add role-based permissions &amp; activity logs here
                  later.
                </li>
              </ul>
            </section>
          </div>
        </div>

        {/* Article Detail Modal */}
        {selectedArticleId && (
          <AdminArticleModal
            articleId={selectedArticleId}
            onClose={() => setSelectedArticleId(null)}
          />
        )}
      </main>
    </div>
  );
}
