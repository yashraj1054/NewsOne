// src/pages/AdminEditors.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Newspaper,
  LayoutDashboard,
  Users,
  FileText,
  LogOut,
  Settings,
  ChevronLeft,
  ChevronRight,
  X,
  RefreshCw,
  Trash2,
  Save,
  Search,
} from "lucide-react";

export default function AdminEditors() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [editors, setEditors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState({
    totalEditors: 0,
  });

  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [lastResetInfo, setLastResetInfo] = useState(null);

  // filters + pagination + detail
  const [roleFilter, setRoleFilter] = useState("all"); // all | admin | editor
  const [searchTerm, setSearchTerm] = useState(""); // 🔍 search by name
  const [currentPage, setCurrentPage] = useState(1);
  const [detailEditor, setDetailEditor] = useState(null);

  // editable form state for detail view (name + email only)
  const [detailForm, setDetailForm] = useState({
    name: "",
    email: "",
  });

  const PAGE_SIZE = 10;

  useEffect(() => {
    if (!token) return;

    const load = async () => {
      try {
        const [overviewRes, editorsRes] = await Promise.all([
          fetch("https://news-one-backend.vercel.app/api/admin/overview", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("https://news-one-backend.vercel.app/api/admin/editors", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const overviewData = overviewRes.ok ? await overviewRes.json() : null;
        const editorsData = editorsRes.ok ? await editorsRes.json() : null;

        if (overviewData) {
          setOverview({
            totalEditors: overviewData.totalEditors,
          });
        }

        if (editorsData?.editors) {
          setEditors(editorsData.editors);
        }
      } catch (err) {
        console.error(err);
        setError("Failed to load editors");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [token]);

  const formatDate = (value) => {
    if (!value) return "-";
    const d = new Date(value);
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const roleLabel = (role) => {
    if (role === "admin") return "Admin";
    return "Editor";
  };

  const isEditorRole = (role) => role !== "admin";

  const handleResetPassword = async (editorId, e) => {
    if (e) e.stopPropagation();
    setError("");
    setInfoMessage("");
    setLastResetInfo(null);

    try {
      const res = await fetch(
        `https://news-one-backend.vercel.app/api/admin/editors/${editorId}/reset-password`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Failed to reset password");
        return;
      }

      const info = { email: data.email, newPassword: data.newPassword };
      setLastResetInfo(info);
      setInfoMessage(
        "Password reset successfully. Share the new password securely."
      );
    } catch (err) {
      console.error(err);
      setError("Something went wrong while resetting password");
    }
  };

  const handleRowClick = (ed) => {
    setDetailEditor(ed);
    setDetailForm({
      name: ed.name || "",
      email: ed.email || "",
    });
    setInfoMessage("");
    setError("");
  };

  // UPDATE editor (name/email only)
  const handleUpdateEditor = async () => {
    if (!detailEditor) return;
    setError("");
    setInfoMessage("");

    const { name, email } = detailForm;

    if (!name || !email) {
      setError("Name and email are required.");
      return;
    }

    try {
      const res = await fetch(
        `https://news-one-backend.vercel.app/api/admin/editors/${detailEditor._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ name, email }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Failed to update editor");
        return;
      }

      const updated = data.editor;

      // update list
      setEditors((prev) =>
        prev.map((e) => (e._id === updated.id ? { ...e, ...updated } : e))
      );

      // update detail
      setDetailEditor((prev) => (prev ? { ...prev, ...updated } : prev));

      setInfoMessage("Editor details updated successfully.");
    } catch (err) {
      console.error(err);
      setError("Something went wrong while updating editor");
    }
  };

  // DELETE editor
  const handleDeleteEditor = async () => {
    if (!detailEditor) return;
    setError("");
    setInfoMessage("");

    const confirm = window.confirm(
      `Are you sure you want to delete editor "${detailEditor.name}"?`
    );
    if (!confirm) return;

    try {
      const res = await fetch(
        `https://news-one-backend.vercel.app/api/admin/editors/${detailEditor._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Failed to delete editor");
        return;
      }

      // remove from list
      setEditors((prev) => prev.filter((e) => e._id !== detailEditor._id));

      const deletedRole = detailEditor.role;
      setDetailEditor(null);

      if (deletedRole !== "admin") {
        setOverview((prev) => ({
          ...prev,
          totalEditors: Math.max(0, (prev.totalEditors || 1) - 1),
        }));
      }

      setInfoMessage("Editor deleted successfully.");
    } catch (err) {
      console.error(err);
      setError("Something went wrong while deleting editor");
    }
  };

  // FILTERS + SEARCH
  const filteredEditors = useMemo(() => {
    let list = editors;

    // role filter
    if (roleFilter === "admin") {
      list = list.filter((e) => e.role === "admin");
    } else if (roleFilter === "editor") {
      list = list.filter((e) => isEditorRole(e.role));
    }

    // search by name
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      list = list.filter((e) => (e.name || "").toLowerCase().includes(term));
    }

    return list;
  }, [editors, roleFilter, searchTerm]);

  // PAGINATION
  const totalPages = Math.max(1, Math.ceil(filteredEditors.length / PAGE_SIZE));

  useEffect(() => {
    setCurrentPage(1);
  }, [roleFilter, searchTerm, editors.length]);

  const paginatedEditors = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredEditors.slice(start, start + PAGE_SIZE);
  }, [filteredEditors, currentPage]);

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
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
            <p className="text-xs text-slate-400">Admin Panel</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          <Link
            to="/admin/dashboard"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-600 hover:bg-slate-100 transition"
          >
            <LayoutDashboard size={16} className="text-slate-400" />
            Dashboard Overview
          </Link>

          {/* ACTIVE: Editors */}
          <div className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-sm">
            <Users size={16} className="text-white" />
            Editors
          </div>

          <Link
            to="/admin/articles"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-600 hover:bg-slate-100 transition"
          >
            <FileText size={16} className="text-slate-400" />
            Articles
          </Link>

          {/* <button
            type="button"
            onClick={() => navigate("/admin/dashboard")}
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
              navigate("/");
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-slate-600 hover:bg-slate-100 transition"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className="flex-1 flex flex-col">
        {/* TOP NAVBAR */}
        <header className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-6 md:px-10 py-5 shadow-md flex items-center justify-between">
          <div>
            <h1 className="text-xl md:text-2xl font-semibold">
              Editors Management
            </h1>
            <p className="text-xs md:text-sm text-indigo-100 mt-1">
              View all editor accounts, search by name, update details, reset
              passwords or delete access.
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

        {/* CONTENT */}
        <div className="px-6 md:px-10 py-6 space-y-6">
          {/* Stats row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard
              title="Total Editors"
              value={overview.totalEditors}
              subtitle="Non-admin accounts"
            />
            <StatCard
              title="Admins"
              value={editors.filter((e) => e.role === "admin").length}
              subtitle="Super users"
            />
            <StatCard
              title="Editors"
              value={editors.filter((e) => isEditorRole(e.role)).length}
              subtitle="Newsroom staff"
            />
          </div>

          {infoMessage && (
            <p className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-2 rounded">
              {infoMessage}
              {lastResetInfo && (
                <>
                  <br />
                  <span className="font-semibold">Editor:</span>{" "}
                  {lastResetInfo.email} |{" "}
                  <span className="font-semibold">New Password:</span>{" "}
                  <code className="bg-white px-1 py-0.5 rounded border border-emerald-100">
                    {lastResetInfo.newPassword}
                  </code>
                </>
              )}
            </p>
          )}

          {error && (
            <p className="text-[11px] text-red-700 bg-red-50 border border-red-100 px-3 py-2 rounded">
              {error}
            </p>
          )}

          {/* Search + Filters row */}
          <div className="flex flex-col md:flex-row md:items-center gap-3 text-[11px]">
            {/* Search box */}
            <div className="flex-1 max-w-xs">
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                Search by name
              </label>
              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5">
                <Search size={14} className="text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Type editor name..."
                  className="w-full text-xs outline-none bg-transparent"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2 md:ml-auto">
              <span className="text-slate-500">Filter by role:</span>
              <FilterChip
                label="All"
                active={roleFilter === "all"}
                onClick={() => setRoleFilter("all")}
              />
              <FilterChip
                label="Admins"
                active={roleFilter === "admin"}
                onClick={() => setRoleFilter("admin")}
              />
              <FilterChip
                label="Editors"
                active={roleFilter === "editor"}
                onClick={() => setRoleFilter("editor")}
              />
            </div>

            <span className="text-slate-400 mt-1 md:mt-5 md:ml-auto">
              Showing {paginatedEditors.length} of {filteredEditors.length}{" "}
              filtered / {editors.length} total
            </span>
          </div>

          {/* Editors table */}
          <section className="bg-white rounded-2xl shadow-sm p-5">
            <div className="flex items-center justify-between mb-2">
              <h2
                className="text-sm font-semibold text-slate-8
00"
              >
                Editors
              </h2>
            </div>

            {loading ? (
              <p className="text-xs text-slate-500">Loading editors...</p>
            ) : filteredEditors.length === 0 ? (
              <p className="text-xs text-slate-500">
                No editors match this name / filter.
              </p>
            ) : (
              <>
                <div className="overflow-x-auto mt-2">
                  <table className="min-w-full text-xs">
                    <thead>
                      <tr className="text-left text-slate-400 border-b border-slate-100">
                        <th className="pb-2 pr-3">Name</th>
                        <th className="pb-2 pr-3">Email</th>
                        <th className="pb-2 pr-3">Role</th>
                        <th className="pb-2 pr-3">Joined</th>
                        <th className="pb-2">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="text-slate-700">
                      {paginatedEditors.map((ed) => (
                        <tr
                          key={ed._id}
                          className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                          onClick={() => handleRowClick(ed)}
                        >
                          <td className="py-2 pr-3 max-w-[200px]">
                            <p className="line-clamp-1 font-medium">
                              {ed.name}
                            </p>
                          </td>
                          <td className="py-2 pr-3 max-w-[220px]">
                            <p className="text-xs text-slate-600 break-all">
                              {ed.email}
                            </p>
                          </td>
                          <td className="py-2 pr-3 text-slate-600">
                            {roleLabel(ed.role)}
                          </td>
                          <td className="py-2 pr-3 text-slate-400">
                            {formatDate(ed.createdAt)}
                          </td>
                          <td className="py-2">
                            <button
                              type="button"
                              onClick={(e) => handleResetPassword(ed._id, e)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
                            >
                              <RefreshCw size={12} />
                              Reset password
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between mt-3 text-[11px] text-slate-500">
                  <span>
                    Page {currentPage} of {totalPages}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => goToPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className={`flex items-center gap-1 px-2 py-1 rounded-full border ${
                        currentPage === 1
                          ? "border-slate-100 text-slate-300 cursor-not-allowed"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <ChevronLeft size={14} />
                      Prev
                    </button>
                    <button
                      type="button"
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className={`flex items-center gap-1 px-2 py-1 rounded-full border ${
                        currentPage === totalPages
                          ? "border-slate-100 text-slate-300 cursor-not-allowed"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      Next
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </section>

          {/* Detail view */}
          {detailEditor && (
            <section className="bg-white rounded-2xl shadow-sm p-5">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h2 className="text-sm font-semibold text-slate-800">
                    Editor Details
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Edit name & email, reset password or delete this account.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailEditor(null)}
                  className="p-1 rounded-full hover:bg-slate-100 text-slate-400"
                >
                  <X size={14} />
                </button>
              </div>

              {/* Editable form (no role select) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs mt-2">
                <div>
                  <label className="text-[11px] font-medium text-slate-500 mb-1 block">
                    Name
                  </label>
                  <input
                    type="text"
                    value={detailForm.name}
                    onChange={(e) =>
                      setDetailForm((f) => ({ ...f, name: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-medium text-slate-500 mb-1 block">
                    Email
                  </label>
                  <input
                    type="email"
                    value={detailForm.email}
                    onChange={(e) =>
                      setDetailForm((f) => ({ ...f, email: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                <div>
                  <p className="text-[11px] font-medium text-slate-500 mb-1">
                    Role
                  </p>
                  <p className="text-xs text-slate-700">
                    {roleLabel(detailEditor.role)}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-medium text-slate-500 mb-1">
                    Joined
                  </p>
                  <p className="text-xs text-slate-700">
                    {formatDate(detailEditor.createdAt)}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-medium text-slate-500 mb-1">
                    Last Updated
                  </p>
                  <p className="text-xs text-slate-700">
                    {formatDate(detailEditor.updatedAt)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleUpdateEditor}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-semibold bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-sm hover:shadow-md transition"
                >
                  <Save size={14} />
                  Save Changes
                </button>

                <button
                  type="button"
                  onClick={(e) => handleResetPassword(detailEditor._id, e)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
                >
                  <RefreshCw size={14} />
                  Reset Password
                </button>

                <button
                  type="button"
                  onClick={handleDeleteEditor}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-700 border border-red-100 hover:bg-red-100 transition"
                >
                  <Trash2 size={14} />
                  Delete Editor
                </button>
              </div>

              {lastResetInfo && lastResetInfo.email === detailForm.email && (
                <div className="mt-3 text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-100 px-3 py-2 rounded">
                  <p className="font-semibold mb-1">
                    Latest reset for this user
                  </p>
                  <p>
                    <span className="font-medium">New Password:</span>{" "}
                    <code className="bg-white px-1 py-0.5 rounded border border-emerald-100">
                      {lastResetInfo.newPassword}
                    </code>
                  </p>
                  <p className="mt-1">
                    Share this password securely and ask them to change it after
                    login.
                  </p>
                </div>
              )}
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

/* small stat card */
function StatCard({ title, value, subtitle }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-4">
      <p className="text-xs text-slate-500 mb-1">{title}</p>
      <p className="text-xl font-semibold text-slate-900 mb-0.5">{value}</p>
      <p className="text-[11px] text-slate-400">{subtitle}</p>
    </div>
  );
}

/* filter chip */
function FilterChip({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-1 rounded-full border text-[11px] ${
        active
          ? "bg-indigo-50 border-indigo-400 text-indigo-700"
          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
      }`}
    >
      {label}
    </button>
  );
}
