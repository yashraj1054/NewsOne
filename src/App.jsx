// src/App.jsx
import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import HomePage from "./pages/HomePage";
import Login from "./pages/LoginPage";

// ADMIN
import AdminDashboard from "./pages/AdminDashboard";
import AdminArticles from "./pages/AdminArticles";
import AdminEditors from "./pages/AdminEditors";

// EDITOR
import EditorLayout from "./layouts/EditorLayout";
import EditorDashboard from "./pages/EditorDashboard";
import EditorNewArticle from "./pages/EditorNewArticle";
import EditorArticlesList from "./pages/EditorArticlesList";
import EditorGuidelines from "./pages/EditorGuidelines";
import EditorProfile from "./pages/EditorProfile";
// import AdminArticleDetail from "./pages/AdminArticleDetail";

export default function App() {
  return (
    <Router>
      <Routes>
        {/* PUBLIC */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />

        {/* ADMIN */}
        <Route
          path="/admin/dashboard"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/editors"
          element={
            <AdminRoute>
              <AdminEditors />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/articles"
          element={
            <AdminRoute>
              <AdminArticles />
            </AdminRoute>
          }
        />

        {/* <Route
          path="/admin/articles/:id"
          element={
            <AdminRoute>
              <AdminArticleDetail />
            </AdminRoute>
          }
        /> */}

        {/* EDITOR AREA (layout) */}
        <Route
          path="/editor"
          element={
            <EditorRoute>
              <EditorLayout />
            </EditorRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<EditorDashboard />} />
          <Route path="new" element={<EditorNewArticle />} />
          <Route path="articles" element={<EditorArticlesList />} />
          <Route path="guidelines" element={<EditorGuidelines />} />
          <Route path="profile" element={<EditorProfile />} />
        </Route>

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

/* ---------- Guards ---------- */

function AdminRoute({ children }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (!token || !user || !user.role) {
    return <Navigate to="/login" replace />;
  }
  if (user.role !== "admin") {
    return <Navigate to="/editor/dashboard" replace />;
  }
  return children;
}

function EditorRoute({ children }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (!token || !user || !user.role) {
    return <Navigate to="/login" replace />;
  }
  if (user.role === "admin") {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return children;
}
