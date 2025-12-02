import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminAddEditor() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleCreateEditor = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    const token = localStorage.getItem("token");
    if (!token) {
      setError("Not authenticated");
      return navigate("/login");
    }

    try {
      const res = await fetch("https://news-one-backend.vercel.app/api/admin/editors", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Failed to create editor");
        return;
      }

      setMessage("Editor created successfully!");
      setName("");
      setEmail("");
      setPassword("");
    } catch (err) {
      console.error(err);
      setError("Something went wrong");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6">
        <h1 className="text-xl font-semibold mb-4 text-slate-800">
          Admin – Create Editor
        </h1>

        {message && (
          <p className="mb-3 text-xs text-green-600 bg-green-50 px-3 py-2 rounded">
            {message}
          </p>
        )}
        {error && (
          <p className="mb-3 text-xs text-red-600 bg-red-50 px-3 py-2 rounded">
            {error}
          </p>
        )}

        <form onSubmit={handleCreateEditor} className="space-y-4">
          <div>
            <label className="block text-sm text-slate-700 mb-1">Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-700 mb-1">
              Password
            </label>
            <input
              type="text"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-semibold py-2.5 shadow-md hover:shadow-lg transition"
          >
            Create Editor
          </button>
        </form>
      </div>
    </div>
  );
}
