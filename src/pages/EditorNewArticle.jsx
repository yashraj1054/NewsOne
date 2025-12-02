// src/pages/EditorNewArticle.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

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

export default function EditorNewArticle() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [selectedCategories, setSelectedCategories] = useState(["latest"]);
  const [imageUrl, setImageUrl] = useState("");
  const [source, setSource] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(id);
  }, []);

  const handleCategoryToggle = (id) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const res = await fetch("https://news-one-backend.vercel.app/api/editor/articles", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          summary,
          content,
          categories: selectedCategories,
          imageUrl,
          source,
          status: "draft",
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Failed to create article");
        return;
      }

      setSuccess("Article saved as draft!");
      setTitle("");
      setSummary("");
      setContent("");
      setImageUrl("");
      setSource("");
      setSelectedCategories(["latest"]);
    } catch (err) {
      console.error(err);
      setError("Something went wrong.");
    }
  };

  return (
    <div className="flex justify-center px-4 py-2 md:py-4">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-xl font-semibold text-slate-800">
            Write New Article
          </h1>
          <p className="text-[11px] text-slate-400">
            {now.toLocaleString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
        <p className="text-xs text-slate-500 mb-4">
          Draft a new story for News One. It will be saved as a draft by
          default and uses the current system time.
        </p>

        {success && (
          <p className="mb-3 text-xs text-green-700 bg-green-50 border border-green-100 px-3 py-2 rounded">
            {success}
          </p>
        )}
        {error && (
          <p className="mb-3 text-xs text-red-700 bg-red-50 border border-red-100 px-3 py-2 rounded">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>

          {/* Summary */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Summary (optional)
            </label>
            <textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              rows={2}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>

          {/* Categories + Image + Source */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Multi categories */}
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Categories (you can choose multiple)
              </label>
              <div className="flex flex-wrap gap-2">
                {CATEGORY_OPTIONS.map((cat) => (
                  <button
                    type="button"
                    key={cat.id}
                    onClick={() => handleCategoryToggle(cat.id)}
                    className={`px-3 py-1 rounded-full text-[11px] border ${
                      selectedCategories.includes(cat.id)
                        ? "bg-indigo-50 border-indigo-400 text-indigo-700"
                        : "bg-slate-50 border-slate-200 text-slate-600"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Image + Source */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Main Image URL
                </label>
                <input
                  type="text"
                  placeholder="https://example.com/image.jpg"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Source of News
                </label>
                <input
                  type="text"
                  placeholder="e.g. PTI, Reuters, Official Statement"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                />
              </div>
            </div>
          </div>

          {/* Content */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Content
            </label>
            <textarea
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={10}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>

          {/* Footer buttons */}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => navigate("/editor/dashboard")}
              className="px-4 py-2 rounded-full text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-full text-xs font-semibold bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-sm hover:shadow-md transition"
            >
              Save Draft
            </button>
          </div>
        </form>

        {/* Optional image preview */}
        {imageUrl && (
          <div className="mt-5">
            <p className="text-[11px] text-slate-500 mb-1">Image preview:</p>
            <div className="w-full max-h-64 overflow-hidden rounded-2xl border border-slate-100">
              <img
                src={imageUrl}
                alt="Article"
                className="w-full object-cover"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
