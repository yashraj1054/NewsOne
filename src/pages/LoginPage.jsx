// src/pages/Login.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogIn, Eye, EyeOff, ArrowLeft } from "lucide-react";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("https://news-one-backend.vercel.app/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        // 🔴 Show clear warning on wrong credentials
        setError(data.message || "Wrong email or password. Please try again.");
        return;
      }

      // Save token & user
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Redirect based on role
      if (data.user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/editor/dashboard");
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-[32px] shadow-xl overflow-hidden relative">
          {/* Back to Home Button */}
          <button
            type="button"
            onClick={() => navigate("/")}
            className="absolute top-4 left-4 p-2 rounded-full bg-white/20 hover:bg-white/30 transition text-white"
            aria-label="Back to home"
          >
            <ArrowLeft size={20} />
          </button>

          {/* Top gradient header */}
          <div className="bg-gradient-to-r from-indigo-500 to-purple-500 px-10 py-10 text-center text-white">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-5">
              <LogIn size={24} />
            </div>
            <h1 className="text-2xl font-semibold mb-2">
              Welcome Back Editor
            </h1>
            <p className="text-sm text-indigo-100">
              Sign in to continue to News One Editorial Panel
            </p>
          </div>

          {/* Form section */}
          <form onSubmit={handleSubmit} className="px-10 py-8">
            <div className="mb-5">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                placeholder="Enter your email"
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 transition"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 pr-10 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 transition"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-400 hover:text-slate-600 transition"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* 🔴 Error message (wrong credentials, etc.) */}
            {error && (
              <p className="mb-4 text-xs text-red-700 bg-red-50 border border-red-100 px-3 py-2 rounded">
                {error}
              </p>
            )}

            {/* Sign In */}
            <button
              type="submit"
              className="w-full rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-semibold py-2.5 shadow-md hover:shadow-lg transition"
            >
              Sign In
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
