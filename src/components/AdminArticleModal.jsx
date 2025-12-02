// src/components/AdminArticleModal.jsx
import React, { useEffect, useState } from "react";
import { X, CheckCircle, XCircle } from "lucide-react";

export default function AdminArticleModal({ articleId, onClose }) {
  const token = localStorage.getItem("token");

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!articleId) return;
    loadArticle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [articleId]);

  const loadArticle = async () => {
  setLoading(true);
  setError("");
  try {
    const res = await fetch(
      `https://news-one-backend.vercel.app/api/admin/articles/${articleId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const contentType = res.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");
    const data = isJson ? await res.json() : {};

    if (!res.ok) {
      setError(data.message || "Failed to load article");
      setArticle(null);
      return;
    }

    setArticle(data.article);
  } catch (err) {
    console.error(err);
    setError("Something went wrong while loading the article.");
  } finally {
    setLoading(false);
  }
};




  const updateStatus = async (newStatus) => {
    if (!article) return;
    setError("");
    setActionMessage("");

    try {
      const res = await fetch(
        `https://news-one-backend.vercel.app/api/admin/articles/${articleId}/status`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Failed to update article status");
        return;
      }

      setArticle(data.article);
      setActionMessage(
        newStatus === "published"
          ? "Article has been published successfully!"
          : "Article moved back to draft."
      );
    } catch (err) {
      console.error(err);
      setError("Something went wrong while updating status.");
    }
  };

  const formatDate = (d) => {
    if (!d) return "-";
    return new Date(d).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (!articleId) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-xl p-6">
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 text-slate-400 hover:text-slate-700"
        >
          <X size={18} />
        </button>

        {loading && (
          <p className="text-xs text-slate-500">Loading article...</p>
        )}

        {error && (
          <p className="text-xs text-red-700 bg-red-50 border border-red-100 px-3 py-2 rounded mb-3">
            {error}
          </p>
        )}

        {!loading && !error && !article && (
          <p className="text-xs text-slate-500">Article not found.</p>
        )}

        {!loading && article && (
          <>
            {actionMessage && (
              <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-2 rounded mb-3">
                {actionMessage}
              </p>
            )}

            <div className="flex items-start justify-between gap-3 mb-2">
              <h2 className="text-lg md:text-xl font-semibold text-slate-900">
                {article.title}
              </h2>
              <span
                className={`text-[11px] px-3 py-1 rounded-full font-semibold ${
                  article.status === "published"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                    : article.status === "pending"
                    ? "bg-amber-50 text-amber-700 border border-amber-100"
                    : "bg-slate-100 text-slate-700 border border-slate-200"
                }`}
              >
                {article.status?.toUpperCase()}
              </span>
            </div>

            <p className="text-[11px] text-slate-500 mb-2">
              By{" "}
              <span className="font-semibold">
                {article.author?.name || "Unknown"}
              </span>{" "}
              • Created: {formatDate(article.createdAt)} • Published:{" "}
              {formatDate(article.publishedAt)}
            </p>

            {article.categories?.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2">
                {article.categories.map((cat, idx) => (
                  <span
                    key={idx}
                    className="text-[10px] px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full font-medium"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            )}

            {article.source && (
              <p className="text-[11px] text-slate-500 mb-3">
                <span className="font-semibold">Source:</span> {article.source}
              </p>
            )}

            <div className="border border-slate-100 bg-slate-50 rounded-xl p-3 text-sm text-slate-700 whitespace-pre-line leading-relaxed">
              {article.content}
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              {article.status !== "published" && (
                <button
                  type="button"
                  onClick={() => updateStatus("published")}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-[11px] font-semibold bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  <CheckCircle size={14} />
                  Approve & Publish
                </button>
              )}

              {article.status === "published" && (
                <button
                  type="button"
                  onClick={() => updateStatus("draft")}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-[11px] font-semibold bg-red-600 text-white hover:bg-red-700"
                >
                  <XCircle size={14} />
                  Send Back to Draft
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
