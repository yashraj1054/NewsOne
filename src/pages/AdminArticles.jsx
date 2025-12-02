// src/pages/AdminArticles.jsx
import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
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
  Search, // ✅ NEW
} from "lucide-react";

export default function AdminArticles() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [overview, setOverview] = useState({
    totalArticles: 0,
    publishedArticles: 0,
    draftArticles: 0,
    pendingReviews: 0,
  });

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  // filter + pagination + detail
  const [statusFilter, setStatusFilter] = useState("all"); // all | draft | in_review | published
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;
  const [detailArticle, setDetailArticle] = useState(null); // clicked row

  // ✅ NEW: search
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (!token) return;

    const load = async () => {
      try {
        const [overviewRes, articlesRes] = await Promise.all([
          fetch("https://news-one-backend.vercel.app/api/admin/overview", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("https://news-one-backend.vercel.app/api/admin/articles", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const overviewData = overviewRes.ok ? await overviewRes.json() : null;
        const articlesData = articlesRes.ok ? await articlesRes.json() : null;

        if (overviewData) {
          setOverview({
            totalArticles: overviewData.totalArticles,
            publishedArticles: overviewData.publishedArticles,
            draftArticles: overviewData.draftArticles,
            pendingReviews: overviewData.pendingReviews || 0,
          });
        }

        if (articlesData?.articles) setArticles(articlesData.articles);
      } catch (err) {
        console.error(err);
        setError("Failed to load articles");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [token]);

  const formatDateTime = (value) => {
    if (!value) return "-";
    const d = new Date(value);
    return d.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const prettyStatus = (status) => {
    if (!status) return "";
    return status.replace("_", " ");
  };

  const statusBadgeClass = (status) => {
    switch (status) {
      case "published":
        return "bg-emerald-50 text-emerald-700 border border-emerald-100";
      case "in_review":
        return "bg-amber-50 text-amber-700 border border-amber-100";
      default:
      case "draft":
        return "bg-slate-50 text-slate-700 border border-slate-200";
    }
  };

  const handleChangeStatus = async (articleId, newStatus, e) => {
    if (e) e.stopPropagation(); // don’t trigger detail view
    setError("");
    setStatusMessage("");

    try {
      const res = await fetch(
        `https://news-one-backend.vercel.app/api/admin/articles/${articleId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Failed to update status");
        return;
      }

      setStatusMessage(`Status updated to "${newStatus}"`);

      setArticles((prev) =>
        prev.map((a) => (a._id === articleId ? { ...a, status: newStatus } : a))
      );

      setDetailArticle((prev) =>
        prev && prev._id === articleId ? { ...prev, status: newStatus } : prev
      );
    } catch (err) {
      console.error(err);
      setError("Something went wrong while updating status");
    }
  };

  // ----- FILTERED + PAGINATED LIST -----

  const filteredArticles = useMemo(() => {
    // first filter by status
    let list =
      statusFilter === "all"
        ? articles
        : articles.filter((a) => a.status === statusFilter);

    // then filter by search term (headline)
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      list = list.filter((a) =>
        (a.title || "").toLowerCase().includes(term)
      );
    }

    return list;
  }, [articles, statusFilter, searchTerm]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredArticles.length / PAGE_SIZE)
  );

  useEffect(() => {
    // whenever filter, data, or search changes, reset to page 1
    setCurrentPage(1);
  }, [statusFilter, articles.length, searchTerm]);

  const paginatedArticles = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredArticles.slice(start, start + PAGE_SIZE);
  }, [filteredArticles, currentPage]);

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* LEFT SIDEBAR – same style as admin dashboard */}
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
            onClick={() => navigate("/admin/dashboard")}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-600 hover:bg-slate-100 transition"
          >
            <LayoutDashboard size={16} className="text-slate-400" />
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

          {/* ACTIVE item */}
          <button
            type="button"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-sm"
          >
            <FileText size={16} className="text-white" />
            Articles
          </button>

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

      {/* MAIN AREA */}
      <main className="flex-1 flex flex-col">
        {/* TOP NAVBAR */}
        <header className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-6 md:px-10 py-5 shadow-md flex items-center justify-between">
          <div>
            <h1 className="text-xl md:text-2xl font-semibold">
              Articles Management
            </h1>
            <p className="text-xs md:text-sm text-indigo-100 mt-1">
              Review and update article statuses across News One.
            </p>
          </div>

          <div className="hidden md:flex items-center gap-3 bg-white/10 rounded-full px-3 py-1.5">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <FileText size={16} />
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
          {/* Small stats row for articles */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <StatCard
              title="Total Articles"
              value={overview.totalArticles}
              subtitle="All stories"
            />
            <StatCard
              title="Published"
              value={overview.publishedArticles}
              subtitle="Live on site"
            />
            <StatCard
              title="Drafts"
              value={overview.draftArticles}
              subtitle="In progress"
            />
            <StatCard
              title="Pending Review"
              value={overview.pendingReviews}
              subtitle="Awaiting approval"
            />
          </div>

          {/* ✅ NEW: Search bar */}
          <div className="w-full">
            <div className="border border-slate-200 flex items-center gap-2 rounded-full px-3 py-2 bg-white shadow-sm">
              <Search size={16} className="text-slate-400" />
              <input
                type="text"
                placeholder="Search articles by headline"
                className="flex-1 text-xs outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {statusMessage && (
            <p className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-2 rounded">
              {statusMessage}
            </p>
          )}
          {error && (
            <p className="text-[11px] text-red-700 bg-red-50 border border-red-100 px-3 py-2 rounded">
              {error}
            </p>
          )}

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="text-slate-500">Filter:</span>
            <FilterChip
              label="All"
              active={statusFilter === "all"}
              onClick={() => setStatusFilter("all")}
            />
            <FilterChip
              label="Draft"
              active={statusFilter === "draft"}
              onClick={() => setStatusFilter("draft")}
            />
            <FilterChip
              label="In Review"
              active={statusFilter === "in_review"}
              onClick={() => setStatusFilter("in_review")}
            />
            <FilterChip
              label="Published"
              active={statusFilter === "published"}
              onClick={() => setStatusFilter("published")}
            />
            <span className="ml-auto text-slate-400">
              Showing {paginatedArticles.length} of {filteredArticles.length}{" "}
              filtered / {articles.length} total
            </span>
          </div>

          {/* Articles table */}
          <section className="bg-white rounded-2xl shadow-sm p-5">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-semibold text-slate-800">Articles</h2>
            </div>

            {loading ? (
              <p className="text-xs text-slate-500">Loading articles...</p>
            ) : filteredArticles.length === 0 ? (
              <p className="text-xs text-slate-500">
                No articles found for this filter / search.
              </p>
            ) : (
              <>
                <div className="overflow-x-auto mt-2">
                  <table className="min-w-full text-xs">
                    <thead>
                      <tr className="text-left text-slate-400 border-b border-slate-100">
                        <th className="pb-2 pr-3">Title</th>
                        <th className="pb-2 pr-3">Author</th>
                        <th className="pb-2 pr-3">Status</th>
                        <th className="pb-2 pr-3">Categories</th>
                        <th className="pb-2 pr-3">Updated</th>
                        <th className="pb-2">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="text-slate-700">
                      {paginatedArticles.map((article) => (
                        <tr
                          key={article._id}
                          className="border-b border-slate-100 align-top hover:bg-slate-50 cursor-pointer"
                          onClick={() => setDetailArticle(article)}
                        >
                          <td className="py-2 pr-3 max-w-[230px]">
                            <p className="line-clamp-2 font-medium">
                              {article.title}
                            </p>
                            {article.summary && (
                              <p className="text-[11px] text-slate-400 line-clamp-1">
                                {article.summary}
                              </p>
                            )}
                          </td>
                          <td className="py-2 pr-3 text-slate-500 max-w-[160px]">
                            <p className="line-clamp-1">
                              {article.author?.name || "—"}
                            </p>
                            <p className="text-[10px] text-slate-400 break-all">
                              {article.author?.email || ""}
                            </p>
                          </td>
                          <td className="py-2 pr-3">
                            <span
                              className={`inline-flex px-2 py-1 rounded-full text-[10px] font-medium ${statusBadgeClass(
                                article.status
                              )}`}
                            >
                              {prettyStatus(article.status)}
                            </span>
                          </td>
                          <td className="py-2 pr-3 text-slate-500 max-w-[160px]">
                            <p className="line-clamp-2">
                              {(article.categories || []).join(", ")}
                            </p>
                          </td>
                          <td className="py-2 pr-3 text-slate-400 whitespace-nowrap">
                            {formatDateTime(article.updatedAt)}
                          </td>
                          <td className="py-2">
                            <div className="flex flex-col gap-1">
                              <button
                                type="button"
                                onClick={(e) =>
                                  handleChangeStatus(article._id, "draft", e)
                                }
                                className="px-2 py-1 rounded-full text-[10px] bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
                              >
                                Mark Draft
                              </button>
                              <button
                                type="button"
                                onClick={(e) =>
                                  handleChangeStatus(
                                    article._id,
                                    "in_review",
                                    e
                                  )
                                }
                                className="px-2 py-1 rounded-full text-[10px] bg-amber-50 text-amber-700 border border-amber-100 hover:bg-amber-100 transition"
                              >
                                Send to Review
                              </button>
                              <button
                                type="button"
                                onClick={(e) =>
                                  handleChangeStatus(
                                    article._id,
                                    "published",
                                    e
                                  )
                                }
                                className="px-2 py-1 rounded-full text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100 transition"
                              >
                                Publish
                              </button>
                            </div>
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
          {detailArticle && (
            <section className="bg-white rounded-2xl shadow-sm p-5">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h2 className="text-sm font-semibold text-slate-800">
                    Article Details
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Click on any row to see full details here.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailArticle(null)}
                  className="p-1 rounded-full hover:bg-slate-100 text-slate-400"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs mt-2">
                <div className="md:col-span-2">
                  <p className="text-[11px] font-medium text-slate-500 mb-1">
                    Title
                  </p>
                  <p className="text-sm font-semibold text-slate-900">
                    {detailArticle.title}
                  </p>
                  {detailArticle.summary && (
                    <>
                      <p className="text-[11px] font-medium text-slate-500 mt-3 mb-1">
                        Summary
                      </p>
                      <p className="text-xs text-slate-700">
                        {detailArticle.summary}
                      </p>
                    </>
                  )}
                </div>
                <div className="space-y-2">
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 mb-1">
                      Status
                    </p>
                    <span
                      className={`inline-flex px-2 py-1 rounded-full text-[10px] font-medium ${statusBadgeClass(
                        detailArticle.status
                      )}`}
                    >
                      {prettyStatus(detailArticle.status)}
                    </span>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 mb-1">
                      Author
                    </p>
                    <p className="text-xs text-slate-700">
                      {detailArticle.author?.name || "—"}
                    </p>
                    <p className="text-[10px] text-slate-400 break-all">
                      {detailArticle.author?.email || ""}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 mb-1">
                      Categories
                    </p>
                    <p className="text-xs text-slate-700">
                      {(detailArticle.categories || []).join(", ") || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 mb-1">
                      Source
                    </p>
                    <p className="text-xs text-slate-700">
                      {detailArticle.source || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 mb-1">
                      Updated
                    </p>
                    <p className="text-xs text-slate-700">
                      {formatDateTime(detailArticle.updatedAt)}
                    </p>
                  </div>
                </div>
              </div>

              {detailArticle.imageUrl && (
                <div className="mt-4">
                  <p className="text-[11px] font-medium text-slate-500 mb-1">
                    Image
                  </p>
                  <div className="w-full max-h-72 overflow-hidden rounded-2xl border border-slate-100">
                    <img
                      src={detailArticle.imageUrl}
                      alt="Article visual"
                      className="w-full object-cover"
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  </div>
                </div>
              )}

              <div className="mt-4">
                <p className="text-[11px] font-medium text-slate-500 mb-1">
                  Content
                </p>
                <div className="max-h-64 overflow-auto border border-slate-100 rounded-xl px-3 py-2 text-xs text-slate-700 whitespace-pre-wrap">
                  {detailArticle.content || "No content provided."}
                </div>
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

/* Small stat card */
function StatCard({ title, value, subtitle }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-4">
      <p className="text-xs text-slate-500 mb-1">{title}</p>
      <p className="text-xl font-semibold text-slate-900 mb-0.5">{value}</p>
      <p className="text-[11px] text-slate-400">{subtitle}</p>
    </div>
  );
}

/* Chip for filter buttons */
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
