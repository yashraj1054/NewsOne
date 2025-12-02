// src/pages/EditorProfile.jsx
import React, { useEffect, useState } from "react";

export default function EditorProfile() {
  const token = localStorage.getItem("token");
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    role: "",
    createdAt: "",
  });

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const [passSuccess, setPassSuccess] = useState("");
  const [passError, setPassError] = useState("");

  // Load profile from API (read-only)
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await fetch("https://news-one-backend.vercel.app/api/editor/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();
        if (res.ok && data.editor) {
          setProfile(data.editor);

          // keep localStorage user in sync (for header/sidebar)
          const existingUser = JSON.parse(
            localStorage.getItem("user") || "{}"
          );
          localStorage.setItem(
            "user",
            JSON.stringify({
              ...existingUser,
              name: data.editor.name,
              email: data.editor.email,
              role: data.editor.role,
            })
          );
        }
      } catch (err) {
        console.error("Profile load error", err);
      }
    };

    if (token) {
      loadProfile();
    }
  }, [token]);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPassError("");
    setPassSuccess("");

    if (!newPassword || !currentPassword) {
      setPassError("Please fill all password fields.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPassError("New passwords do not match.");
      return;
    }

    try {
      const res = await fetch(
        "https://news-one-backend.vercel.app/api/editor/change-password",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ currentPassword, newPassword }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        setPassError(data.message || "Failed to change password");
        return;
      }

      setPassSuccess("Password updated successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (err) {
      console.error(err);
      setPassError("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="flex justify-center px-4 py-2 md:py-4">
      <div className="w-full max-w-3xl space-y-6">
        {/* READ-ONLY PROFILE INFO */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h1 className="text-lg font-semibold text-slate-800 mb-1">
            Profile
          </h1>
          <p className="text-xs text-slate-500 mb-4">
            Your basic details are managed by the admin. You can only update
            your password from here.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs font-medium text-slate-500 mb-1">Name</p>
              <p className="px-3 py-2 rounded-xl border border-slate-100 bg-slate-50 text-slate-700">
                {profile.name || "—"}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 mb-1">
                Email Address
              </p>
              <p className="px-3 py-2 rounded-xl border border-slate-100 bg-slate-50 text-slate-700 break-all">
                {profile.email || "—"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4 text-[11px] text-slate-500">
            <p>
              Role:{" "}
              <span className="font-medium text-slate-700">
                {profile.role || "editor"}
              </span>
            </p>
            {profile.createdAt && (
              <p>
                Joined:{" "}
                <span className="font-medium text-slate-700">
                  {new Date(profile.createdAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </p>
            )}
          </div>
        </div>

        {/* CHANGE PASSWORD */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-1">
            Change Password
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Use a strong password you haven&apos;t used elsewhere.
          </p>

          {passSuccess && (
            <p className="mb-3 text-[11px] text-green-700 bg-green-50 border border-green-100 px-3 py-2 rounded">
              {passSuccess}
            </p>
          )}
          {passError && (
            <p className="mb-3 text-[11px] text-red-700 bg-red-50 border border-red-100 px-3 py-2 rounded">
              {passError}
            </p>
          )}

          <form onSubmit={handlePasswordSubmit} className="space-y-3 text-sm">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 rounded-full text-xs font-semibold bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-sm hover:shadow-md transition"
              >
                Update Password
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
