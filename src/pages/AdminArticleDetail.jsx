// // src/pages/AdminArticleDetail.jsx
// import React, { useEffect, useState } from "react";
// import { useNavigate, useParams, Link } from "react-router-dom";
// import {
//   Newspaper,
//   LayoutDashboard,
//   Users,
//   FileText,
//   Settings,
//   ArrowLeft,
//   CheckCircle,
//   XCircle,
// } from "lucide-react";

// export default function AdminArticleDetail() {
//   const { id } = useParams();
//   const token = localStorage.getItem("token");
//   const user = JSON.parse(localStorage.getItem("user") || "{}");
//   const navigate = useNavigate();

//   const [article, setArticle] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [actionMessage, setActionMessage] = useState("");

//   useEffect(() => {
//     loadArticle();
//   }, [id]);

//   const loadArticle = async () => {
//     try {
//       const res = await fetch(
//         `http://localhost:8000/api/admin/articles/${id}`,
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );

//       const data = await res.json();
//       if (!res.ok) {
//         navigate("/admin/articles");
//         return;
//       }
//       setArticle(data.article);
//     } catch (err) {
//       console.error(err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const updateStatus = async (newStatus) => {
//     try {
//       const res = await fetch(
//         `http://localhost:8000/api/admin/articles/${id}/status`,
//         {
//           method: "PUT",
//           headers: {
//             Authorization: `Bearer ${token}`,
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify({ status: newStatus }),
//         }
//       );
//       const data = await res.json();
//       if (res.ok) {
//         setArticle({ ...article, status: newStatus });
//         setActionMessage(
//           newStatus === "published"
//             ? "Article has been published successfully!"
//             : "Article moved back to draft."
//         );
//       }
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   const formatDate = (d) => {
//     if (!d) return "-";
//     return new Date(d).toLocaleDateString("en-IN", {
//       day: "2-digit",
//       month: "short",
//       year: "numeric",
//     });
//   };

//   if (loading)
//     return (
//       <p className="text-center p-6 text-xs text-slate-500">Loading article...</p>
//     );

//   if (!article) return null;

//   return (
//     <div className="min-h-screen bg-slate-50 flex">

//       {/* SIDEBAR */}
//       <aside className="hidden md:flex flex-col w-64 bg-white shadow-lg">
//         <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-3">
//           <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center">
//             <Newspaper size={20} />
//           </div>
//           <div>
//             <p className="text-sm font-semibold text-slate-800">News One</p>
//             <p className="text-xs text-slate-400">Admin Panel</p>
//           </div>
//         </div>

//         <nav className="flex-1 px-3 py-4 space-y-1">
//           <Link
//             to="/admin/dashboard"
//             className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-600 hover:bg-slate-100"
//           >
//             <LayoutDashboard size={16} /> Dashboard
//           </Link>

//           <Link
//             to="/admin/editors"
//             className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-600 hover:bg-slate-100"
//           >
//             <Users size={16} /> Editors
//           </Link>

//           <Link
//             to="/admin/articles"
//             className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-sm"
//           >
//             <FileText size={16} />
//             Articles
//           </Link>

//           <button className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-600 hover:bg-slate-100">
//             <Settings size={16} /> Settings
//           </button>
//         </nav>

//         <div className="px-3 pb-4">
//           <button
//             onClick={() => {
//               localStorage.clear();
//               navigate("/login");
//             }}
//             className="w-full text-left text-xs px-3 py-2 rounded-xl hover:bg-slate-100"
//           >
//             Logout ↪
//           </button>
//         </div>
//       </aside>

//       {/* MAIN PANEL */}
//       <main className="flex-1 flex flex-col">

//         <header className="bg-gradient-to-r from-indigo-500 to-purple-500 px-6 md:px-10 py-4 text-white shadow-md flex items-center justify-between">
//           <div>
//             <h1 className="text-lg md:text-xl font-semibold">Article Details</h1>
//             <p className="text-xs text-indigo-100">Review and manage article status</p>
//           </div>
//         </header>

//         {/* ARTICLE CONTENT */}
//         <div className="px-6 md:px-10 py-6 space-y-6">
//           <button
//             className="flex items-center gap-2 text-sm text-indigo-600 mb-4"
//             onClick={() => navigate("/admin/articles")}
//           >
//             <ArrowLeft size={14} />
//             Back to Articles
//           </button>

//           {actionMessage && (
//             <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-2 rounded">
//               {actionMessage}
//             </p>
//           )}

//           <section className="bg-white shadow-sm rounded-2xl p-6 space-y-3">
//             <h2 className="text-xl font-bold text-slate-900">{article.title}</h2>

//             <p className="text-xs text-slate-500">
//               By <strong>{article.editor?.name || "Unknown"}</strong> —{" "}
//               {formatDate(article.publishedAt)}
//             </p>

//             <div className="flex flex-wrap gap-2 mt-1">
//               {article.categories?.map((cat, idx) => (
//                 <span
//                   key={idx}
//                   className="text-[10px] px-2 py-1 bg-indigo-50 text-indigo-700 font-medium rounded-full"
//                 >
//                   {cat}
//                 </span>
//               ))}
//             </div>

//             <div className="border-t pt-3 mt-2 text-sm text-slate-700 whitespace-pre-line leading-relaxed">
//               {article.content}
//             </div>

//             {/* Actions */}
//             <div className="pt-4 flex gap-3">
//               {article.status !== "published" && (
//                 <button
//                   onClick={() => updateStatus("published")}
//                   className="flex items-center gap-2 px-4 py-2 text-xs rounded-full bg-emerald-600 text-white hover:bg-emerald-700"
//                 >
//                   <CheckCircle size={14} /> Approve & Publish
//                 </button>
//               )}

//               {article.status === "published" && (
//                 <button
//                   onClick={() => updateStatus("draft")}
//                   className="flex items-center gap-2 px-4 py-2 text-xs rounded-full bg-red-600 text-white hover:bg-red-700"
//                 >
//                   <XCircle size={14} /> Send Back to Draft
//                 </button>
//               )}
//             </div>
//           </section>
//         </div>
//       </main>
//     </div>
//   );
// }
