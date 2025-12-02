// src/components/EditorArticleModal.jsx
import React, { useEffect, useState } from "react";
import { X, Clock, CalendarDays } from "lucide-react";

const CATEGORY_OPTIONS = [
  { id: "latest", label: "Latest" },
  { id: "business", label: "Business" },
  { id: "sports", label: "Sports" },
  { id: "entertainment", label: "Entertainment" },
  { id: "political", label: "Political" },
  { id: "international", label: "International" },
  { id: "tech", label: "Tech" },
  { id: "automobile", label: "Automobile" },
  { id: "law", label: "Law" },
  { id: "other", label: "Other" },
];

export default function EditorArticleModal({
  articleId,
  onClose,
  onUpdated, // optional: parent can refetch list
}) {
  const token = localStorage.getItem("token");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [source, setSource] = useState("");
  const [status, setStatus] = useState("draft");
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [meta, setMeta] = useState({
    createdAt: "",
    updatedAt: "",
  });

  // ---- helpers ----
  const formatDateTime = (value) => {
    if (!value) return "";
    const d = new Date(value);
    return d.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const timeAgo = (value) => {
    if (!value) return "";
    const date = new Date(value);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    if (diffMins < 60) {
      return `${diffMins || 1} min${diffMins === 1 ? "" : "s"} ago`;
    }
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) {
      return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
    }
    const days = Math.floor(diffHours / 24);
    return `${days} day${days === 1 ? "" : "s"} ago`;
  };

  const toggleCategory = (id) => {
    setSelectedCategories((prev) =>
      prev.includes(id)
        ? prev.filter((c) => c !== id)
        : [...prev, id]
    );
  };

  // ---- load article ----
  useEffect(() => {
    if (!articleId || !token) return;

    const controller = new AbortController();

    const load = async () => {
      try {
        setLoading(true);
        setLoadError("");

        const res = await fetch(
          `https://news-one-backend.vercel.app/api/editor/articles/${articleId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to load article");
        }

        const a = data.article;

        setTitle(a.title || "");
        setSummary(a.summary || "");
        setContent(a.content || "");
        setImageUrl(a.imageUrl || "");
        setSource(a.source || "");
        setStatus(a.status || "draft");

        // categories from DB are lowercase; ensure unique
        const cats = Array.isArray(a.categories) ? [...new Set(a.categories)] : [];
        setSelectedCategories(cats);

        setMeta({
          createdAt: a.createdAt,
          updatedAt: a.updatedAt,
        });
      } catch (err) {
        if (err.name === "AbortError") return;
        console.error(err);
        setLoadError(err.message || "Something went wrong while loading the article.");
      } finally {
        setLoading(false);
      }
    };

    load();

    return () => controller.abort();
  }, [articleId, token]);

  // ---- save article ----
  const handleSave = async (e) => {
    e.preventDefault();
    if (!articleId || !token) return;

    setSaveError("");
    setSuccessMsg("");
    setSaving(true);

    try {
      const payload = {
        title,
        summary,
        content,
        imageUrl,
        source,
        status,
        // ✅ send ONLY current chips (lowercase IDs), backend will normalize/dedupe
        categories: selectedCategories,
      };

      const res = await fetch(
        `https://news-one-backend.vercel.app/api/editor/articles/${articleId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to save article");
      }

      setSuccessMsg("Article updated successfully.");

      if (onUpdated) {
        onUpdated(data.article);
      }

      // small delay so user can see success then close
      setTimeout(() => {
        onClose();
      }, 400);
    } catch (err) {
      console.error(err);
      setSaveError(err.message || "Something went wrong while saving.");
    } finally {
      setSaving(false);
    }
  };

  // ---- UI ----
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* dark overlay */}
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* modal body */}
      <div className="relative z-10 w-full max-w-4xl max-h-[90vh] bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col">
        {/* gradient header */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-500 px-6 py-4 flex items-center justify-between text-white">
          <div>
            <h2 className="text-sm md:text-base font-semibold">
              Edit Article
            </h2>
            <p className="text-[11px] md:text-xs text-indigo-100">
              Update any details of this article. Changes may require admin approval.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/15 transition"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* scrollable content */}
        <form
          onSubmit={handleSave}
          className="flex-1 overflow-y-auto px-6 py-5 space-y-4 text-xs md:text-sm"
        >
          {/* load error */}
          {loadError && (
            <p className="text-[11px] text-red-700 bg-red-50 border border-red-100 px-3 py-2 rounded">
              {loadError}
            </p>
          )}

          {/* meta row */}
          <div className="flex flex-wrap gap-4 text-[11px] text-slate-500 mb-1">
            {meta.updatedAt && (
              <span className="inline-flex items-center gap-1">
                <Clock size={12} />
                {timeAgo(meta.updatedAt)}
              </span>
            )}
            {meta.createdAt && (
              <span className="inline-flex items-center gap-1">
                <CalendarDays size={12} />
                {formatDateTime(meta.createdAt)}
              </span>
            )}
          </div>

          {/* title */}
          <div>
            <label className="block text-[11px] font-medium text-slate-700 mb-1">
              Title
            </label>
            <input
              type="text"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          {/* summary */}
          <div>
            <label className="block text-[11px] font-medium text-slate-700 mb-1">
              Summary (optional)
            </label>
            <textarea
              rows={2}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 resize-none"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
            />
          </div>

          {/* category + status row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* categories */}
            <div>
              <label className="block text-[11px] font-medium text-slate-700 mb-1">
                Categories (you can choose multiple)
              </label>
              <div className="flex flex-wrap gap-2">
                {CATEGORY_OPTIONS.map((cat) => {
                  const active = selectedCategories.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleCategory(cat.id)}
                      className={`px-3 py-1 rounded-full border text-[11px] transition ${
                        active
                          ? "bg-indigo-50 border-indigo-400 text-indigo-700"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-700"
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* status */}
            <div>
              <label className="block text-[11px] font-medium text-slate-700 mb-1">
                Status
              </label>
              <select
                className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 text-xs"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="draft">Draft</option>
                <option value="in_review">Submit for Review</option>
                <option value="published">Published (if allowed)</option>
              </select>
              <p className="mt-1 text-[10px] text-slate-400">
                Usually you&apos;ll move from Draft → Submit for Review. Published is
                typically managed by admin.
              </p>
            </div>
          </div>

          {/* image + source */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-medium text-slate-700 mb-1">
                Main Image URL
              </label>
              <input
                type="url"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                placeholder="https://example.com/image.jpg"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-700 mb-1">
                Source of News
              </label>
              <input
                type="text"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                placeholder="e.g. PTI, Reuters, Official Statement"
                value={source}
                onChange={(e) => setSource(e.target.value)}
              />
            </div>
          </div>

          {/* content */}
          <div>
            <label className="block text-[11px] font-medium text-slate-700 mb-1">
              Content
            </label>
            <textarea
              rows={10}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
          </div>

          {/* save error / success */}
          {saveError && (
            <p className="text-[11px] text-red-700 bg-red-50 border border-red-100 px-3 py-2 rounded">
              {saveError}
            </p>
          )}
          {successMsg && (
            <p className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-2 rounded">
              {successMsg}
            </p>
          )}

          {/* footer buttons */}
          <div className="flex justify-end gap-3 pt-2 pb-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || loading}
              className="px-5 py-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-xs font-semibold shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
