// src/pages/HomePage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Newspaper,
  Flame,
  LineChart,
  Trophy,
  Clapperboard,
  Landmark,
  Globe2,
  Cpu,
  Car,
  Gavel,
  Search,
  Clock,
  CalendarDays,
  Menu,
  X,
} from "lucide-react";
import PublicArticleModal from "../components/PublicArticleModal";

const CATEGORIES = [
  // id is for UI, apiCategory is what we send to backend (matches Article.categories)
  { id: "latest", label: "Latest News", icon: Flame, apiCategory: null }, // all published
  { id: "business", label: "Business News", icon: LineChart, apiCategory: "Business" },
  { id: "sports", label: "Sports News", icon: Trophy, apiCategory: "Sports" },
  {
    id: "entertainment",
    label: "Entertainment News",
    icon: Clapperboard,
    apiCategory: "Entertainment",
  },
  { id: "political", label: "Political News", icon: Landmark, apiCategory: "Political" },
  {
    id: "international",
    label: "International News",
    icon: Globe2,
    apiCategory: "International",
  },
  { id: "tech", label: "Tech News", icon: Cpu, apiCategory: "Tech" },
  { id: "automobile", label: "Automobile News", icon: Car, apiCategory: "Automobile" },
  { id: "law", label: "Law News", icon: Gavel, apiCategory: "Law" },

  // ⭐ New category
  { id: "other", label: "Other News", icon: Newspaper, apiCategory: "Other" },
];

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState("latest");
  const [searchText, setSearchText] = useState("");
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedArticleId, setSelectedArticleId] = useState(null); // for popup

  const navigate = useNavigate();

  // helper: category object + params for API
  const currentCategory =
    CATEGORIES.find((c) => c.id === activeCategory) || CATEGORIES[0];

  useEffect(() => {
    const controller = new AbortController();

    const fetchArticles = async () => {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams();

        if (currentCategory.apiCategory) {
          params.append("category", currentCategory.apiCategory);
        }
        if (searchText.trim()) {
          params.append("search", searchText.trim());
        }

        const qs = params.toString();
        const url = qs
          ? `https://news-one-backend.vercel.app/api/public/articles?${qs}`
          : `https://news-one-backend.vercel.app/api/public/articles`;

        const res = await fetch(url, { signal: controller.signal });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to load news");
        }

        setArticles(data.articles || []);
      } catch (err) {
        if (err.name === "AbortError") return;
        console.error(err);
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();

    return () => controller.abort();
  }, [activeCategory, searchText, currentCategory.apiCategory]);

  const timeAgo = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours < 1) {
      const mins = Math.floor(diffMs / (1000 * 60));
      return `${mins || 1} min${mins === 1 ? "" : "s"} ago`;
    }
    if (diffHours < 24) {
      return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
    }
    const days = Math.floor(diffHours / 24);
    return `${days} day${days === 1 ? "" : "s"} ago`;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handleCardClick = (id) => {
    setSelectedArticleId(id);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans overflow-x-hidden">
      {/* FIXED NAVBAR */}
      <nav className="fixed top-0 left-0 right-0 z-40 bg-gradient-to-r from-indigo-500 to-purple-500 h-16 md:h-20 flex items-center shadow-md">
        <div className="max-w-7xl mx-auto w-full px-4 md:px-6 flex items-center justify-between">
          <div className="flex items-center gap-3 text-white">
            <button
              type="button"
              className="md:hidden p-1.5 rounded-full hover:bg-white/10"
              onClick={() => setSidebarOpen((prev) => !prev)}
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <Newspaper size={22} />
            </div>
            <span className="text-lg md:text-xl font-semibold">
              News One
            </span>
          </div>

          <button
            onClick={() => navigate("/login")}
            className="px-4 py-1.5 text-sm font-semibold rounded-full bg-white text-indigo-600 shadow hover:shadow-md transition"
          >
            Login
          </button>
        </div>
      </nav>

      <div className="pt-16 md:pt-20 flex">
        {/* DESKTOP SIDEBAR */}
        <aside className="hidden md:flex fixed top-16 md:top-20 left-0 w-64 h-[calc(100vh-4rem)] md:h-[calc(100vh-5rem)] z-30">
          <div className="bg-white border-slate-100 shadow-sm p-4 w-full overflow-y-auto">
            <p className="text-xs text-slate-400 font-semibold tracking-[0.22em] mb-4">
              CATEGORIES
            </p>

            <div className="flex flex-col gap-1 pb-6">
              {CATEGORIES.map(({ id, label, icon: Icon }) => {
                const active = activeCategory === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveCategory(id)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition
                      ${
                        active
                          ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md"
                          : "text-slate-600 hover:bg-gradient-to-r hover:from-indigo-500 hover:to-purple-500 hover:text-white"
                      }`}
                  >
                    <Icon
                      size={18}
                      className={`transition ${
                        active ? "text-white" : "text-slate-500"
                      }`}
                    />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 md:ml-64">
          <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">
            {/* MOBILE CATEGORIES */}
            <div className="md:hidden mb-4">
              {sidebarOpen && (
                <div className="bg-white rounded-2xl shadow-sm p-3 mb-3">
                  <p className="text-xs text-slate-400 font-semibold tracking-[0.22em] mb-2">
                    CATEGORIES
                  </p>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {CATEGORIES.map(({ id, label }) => {
                      const active = activeCategory === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            setActiveCategory(id);
                            setSidebarOpen(false);
                          }}
                          className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs border transition
                            ${
                              active
                                ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white border-indigo-500"
                                : "bg-slate-50 text-slate-600 border-slate-200"
                            }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Title + subtitle */}
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
              Latest News
            </h1>
            <p className="text-slate-500 mt-1 mb-4">
              Stay updated with the latest happenings
            </p>

            {/* Search bar */}
            <div className="border border-slate-200 flex items-center gap-3 rounded-full px-4 py-2 bg-white shadow-sm">
              <Search className="text-slate-400" size={20} />
              <input
                type="text"
                placeholder="Search news by headline (e.g., 'Budget', 'Cricket')"
                className="flex-1 outline-none text-sm"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>

            {/* Error / Loading */}
            {error && (
              <p className="mt-3 text-xs text-red-700 bg-red-50 border border-red-100 px-3 py-2 rounded">
                {error}
              </p>
            )}

            {/* News cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 pb-10">
              {loading ? (
                <p className="text-xs text-slate-500 col-span-full">
                  Loading news…
                </p>
              ) : articles.length === 0 ? (
                <p className="text-xs text-slate-500 col-span-full">
                  No news found for this category yet.
                </p>
              ) : (
                articles.map((news) => (
                  <article
                    key={news._id}
                    onClick={() => handleCardClick(news._id)}
                    className="bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-md transition cursor-pointer"
                  >
                    {news.imageUrl ? (
                      <img
                        src={news.imageUrl}
                        alt={news.title}
                        className="h-48 w-full object-cover"
                      />
                    ) : (
                      <div className="h-48 w-full bg-slate-100 flex items-center justify-center text-slate-400 text-xs">
                        No image available
                      </div>
                    )}
                    <div className="p-4">
                      <h3 className="text-sm md:text-base font-semibold text-slate-900 mb-3 leading-snug line-clamp-2">
                        {news.title}
                      </h3>
                      {/* footer: time left, date right */}
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="flex items-center gap-1.5">
                          <Clock size={14} />
                          {timeAgo(news.publishedAt || news.createdAt)}
                        </span>
                        <span className="flex items-center gap-1.5 text-right">
                          <CalendarDays size={14} />
                          {formatDate(news.publishedAt || news.createdAt)}
                        </span>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>
        </main>
      </div>

      {/* 📖 Read-only Article Modal */}
      {selectedArticleId && (
        <PublicArticleModal
          articleId={selectedArticleId}
          onClose={() => setSelectedArticleId(null)}
        />
      )}
    </div>
  );
}
