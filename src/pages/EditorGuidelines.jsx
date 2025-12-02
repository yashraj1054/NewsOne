// src/pages/EditorGuidelines.jsx
import React from "react";

export default function EditorGuidelines() {
  return (
    <div className="flex justify-center px-4 py-2 md:py-4">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-sm p-6">
        <h1 className="text-xl font-semibold text-slate-800 mb-2">
          Editorial Guidelines
        </h1>
        <p className="text-xs text-slate-500 mb-4">
          These are example guidelines. You can replace them with your real
          editorial rules.
        </p>

        <ol className="list-decimal ml-4 space-y-2 text-xs text-slate-700">
          <li>Verify all facts and sources before publishing.</li>
          <li>Use neutral, unbiased language in news coverage.</li>
          <li>Always provide attribution for quotes and media.</li>
          <li>Titles should be clear, accurate, and not clickbait.</li>
          <li>Follow the style and voice of News One.</li>
        </ol>
      </div>
    </div>
  );
}
