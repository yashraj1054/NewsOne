// src/components/PublicArticleModal.jsx
import React, { useEffect, useState } from "react";
import { X, Clock, CalendarDays } from "lucide-react";

export default function PublicArticleModal({ articleId, onClose }) {
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!articleId) return;

    const controller = new AbortController();

    const loadArticle = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(
          `https://news-one-backend.vercel.app/api/public/articles/${articleId}`,
          { signal: controller.signal }
        );
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to load article");
        }

        setArticle(data.article || null);
      } catch (err) {
        if (err.name === "AbortError") return;
        console.error(err);
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    loadArticle();

    return () => controller.abort();
  }, [articleId]);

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

  const formatDateTime = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const publishedAt = article?.publishedAt || article?.createdAt;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal card (fixed size) */}
      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* ✕ close button on top-right over image */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-20 p-1.5 rounded-full bg-white/90 shadow hover:bg-white text-slate-600"
          aria-label="Close article"
        >
          <X size={16} />
        </button>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-5 text-xs text-slate-500">Loading article…</div>
          ) : error ? (
            <div className="p-5 text-xs text-red-600">{error}</div>
          ) : !article ? (
            <div className="p-5 text-xs text-slate-500">
              Article not available.
            </div>
          ) : (
            <>
              {/* Image */}
              {article.imageUrl ? (
                <div className="w-full h-56 md:h-64 bg-slate-100 overflow-hidden">
                  <img
                    src={article.imageUrl}
                    alt={article.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-full h-40 bg-slate-100 flex items-center justify-center text-slate-400 text-xs">
                  No image available
                </div>
              )}

              {/* Content block */}
              <div className="px-5 py-4 space-y-3 text-sm">
                {/* Title */}
                <h1 className="text-lg md:text-xl font-semibold text-slate-900 leading-snug">
                  {article.title}
                </h1>

                {/* Meta row: author + time + date */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <div className="flex flex-wrap items-center gap-2">
                    {article.author?.name && (
                      <span>By {article.author.name}</span>
                    )}
                    {article.source && (
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        Source: {article.source}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1.5">
                      <Clock size={12} />
                      {timeAgo(publishedAt)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CalendarDays size={12} />
                      {formatDateTime(publishedAt)}
                    </span>
                  </div>
                </div>

                {/* Categories */}
                {Array.isArray(article.categories) &&
                  article.categories.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-1">
                      {article.categories.map((cat) => (
                        <span
                          key={cat}
                          className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-medium"
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                  )}

                {/* Summary */}
                {article.summary && (
                  <p className="text-[13px] text-slate-600 mt-1">
                    {article.summary}
                  </p>
                )}

                <hr className="my-3 border-slate-100" />

                {/* Content */}
                <div className="text-[13px] leading-relaxed text-slate-800 whitespace-pre-wrap">
                  {article.content}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
