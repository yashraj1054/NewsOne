// src/pages/EditorDashboard.jsx
import React, { useEffect, useState } from "react";

export default function EditorDashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");

  const [stats, setStats] = useState({
    totalArticles: 0,
    drafts: 0,
    published: 0,
    inReview: 0,
  });
  const [recentArticles, setRecentArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;

    const load = async () => {
      try {
        const [overviewRes, articlesRes] = await Promise.all([
          fetch("https://news-one-backend.vercel.app/api/editor/overview", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("https://news-one-backend.vercel.app/api/editor/articles?limit=3", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const overviewData = overviewRes.ok ? await overviewRes.json() : null;
        const articlesData = articlesRes.ok ? await articlesRes.json() : null;

        if (overviewData) setStats(overviewData);
        if (articlesData?.articles) setRecentArticles(articlesData.articles);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [token]);

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="Total Articles"
          value={stats.totalArticles}
          subtitle="All your stories"
        />
        <StatCard
          title="Drafts"
          value={stats.drafts}
          subtitle="Waiting for you"
        />
        <StatCard
          title="Published"
          value={stats.published}
          subtitle="Live on the site"
        />
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <section className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="text-sm font-semibold text-slate-800 mb-3">
              Quick Actions
            </h2>
            <p className="text-xs text-slate-500">
              Use the left sidebar to create new stories or open &quot;My
              Articles&quot; to manage drafts and published content.
            </p>
          </section>

          <section className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="text-sm font-semibold text-slate-800 mb-3">
              Recent Articles
            </h2>
            {loading ? (
              <p className="text-xs text-slate-500">Loading...</p>
            ) : recentArticles.length === 0 ? (
              <p className="text-xs text-slate-500">
                You haven&apos;t created any articles yet.
              </p>
            ) : (
              <ul className="space-y-2 text-xs text-slate-700">
                {recentArticles.map((article) => (
                  <li
                    key={article._id}
                    className="flex justify-between border-b border-slate-100 pb-2 last:border-b-0 last:pb-0"
                  >
                    <span className="pr-3 line-clamp-1">{article.title}</span>
                    <span className="text-slate-400 capitalize">
                      {article.status.replace("_", " ")}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <section className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="text-sm font-semibold text-slate-800 mb-3">
              Profile Summary
            </h2>
            <p className="text-xs text-slate-500 mb-1">
              Name:{" "}
              <span className="font-medium text-slate-700">
                {user.name || "Editor"}
              </span>
            </p>
            <p className="text-xs text-slate-500 mb-1">
              Email:{" "}
              <span className="font-medium text-slate-700 break-all">
                {user.email || "editor@newsone.live"}
              </span>
            </p>
            <p className="text-xs text-slate-500">
              Role:{" "}
              <span className="font-medium text-slate-700">
                {user.role || "editor"}
              </span>
            </p>
          </section>

          <section className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="text-sm font-semibold text-slate-800 mb-3">
              Editorial Notes
            </h2>
            <ul className="text-xs text-slate-600 space-y-2">
              <li>• Prioritize breaking stories on the home page.</li>
              <li>• Always verify sources before publishing.</li>
              <li>• Use relevant tags for better discovery.</li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}

function StatCard({ title, value, subtitle }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-4">
      <p className="text-xs text-slate-500 mb-1">{title}</p>
      <p className="text-xl font-semibold text-slate-900 mb-1">{value}</p>
      <p className="text-[11px] text-slate-400">{subtitle}</p>
    </div>
  );
}
