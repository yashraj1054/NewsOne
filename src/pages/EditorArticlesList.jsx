// src/pages/EditorArticlesList.jsx
import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import EditorArticleModal from "../components/EditorArticleModal";

export default function EditorArticlesList() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [selectedArticleId, setSelectedArticleId] = useState(null);

  const statusFilter = searchParams.get("status") || "";

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchArticles = async () => {
      try {
        const qs = statusFilter ? `?status=${statusFilter}` : "";
        const res = await fetch(
          `https://news-one-backend.vercel.app/api/editor/articles${qs}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const data = await res.json();
        if (res.ok) setArticles(data.articles || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, [token, navigate, statusFilter]);

  const prettyStatus = (status) =>
    status ? status.replace("_", " ").toUpperCase() : "";

  return (
    <div className="flex justify-center px-4 py-2 md:py-4">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-xl font-semibold text-slate-800">
              My Articles
            </h1>
            <p className="text-xs text-slate-500">
              {statusFilter === "draft"
                ? "Showing only your drafts."
                : "Showing all your articles."}
            </p>
          </div>
          <button
            onClick={() => navigate("/editor/new")}
            className="px-4 py-2 rounded-full text-xs font-semibold bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-sm hover:shadow-md transition"
          >
            New Article
          </button>
        </div>

        {loading ? (
          <p className="text-xs text-slate-500">Loading...</p>
        ) : articles.length === 0 ? (
          <p className="text-xs text-slate-500">
            No articles found yet. Start by creating a new article.
          </p>
        ) : (
          <div className="overflow-x-auto mt-3">
            <table className="min-w-full text-xs">
              <thead>
                <tr className="text-left text-slate-400 border-b border-slate-100">
                  <th className="pb-2 pr-4">Title</th>
                  <th className="pb-2 pr-4">Status</th>
                  <th className="pb-2 pr-4">Categories</th>
                  <th className="pb-2">Last Updated</th>
                </tr>
              </thead>
              <tbody className="text-slate-700">
                {articles.map((article) => (
                  <tr
                    key={article._id}
                    onClick={() => setSelectedArticleId(article._id)}
                    className="border-b border-slate-100 cursor-pointer hover:bg-slate-50"
                  >
                    <td className="py-2 pr-4 max-w-xs line-clamp-1">
                      {article.title}
                    </td>
                    <td className="py-2 pr-4">
                      <span className="inline-flex px-2 py-1 rounded-full text-[10px] font-medium bg-slate-100 text-slate-700">
                        {prettyStatus(article.status)}
                      </span>
                    </td>
                    <td className="py-2 pr-4 text-slate-500">
                      {(article.categories || []).join(", ")}
                    </td>
                    <td className="py-2 text-slate-400">
                      {article.updatedAt
                        ? new Date(article.updatedAt).toLocaleString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ✨ Edit Article Modal */}
      {selectedArticleId && (
        <EditorArticleModal
          articleId={selectedArticleId}
          onClose={() => setSelectedArticleId(null)}
          onUpdated={(updated) => {
            setArticles((prev) =>
              prev.map((a) => (a._id === updated._id ? updated : a))
            );
          }}
        />
      )}
    </div>
  );
}
