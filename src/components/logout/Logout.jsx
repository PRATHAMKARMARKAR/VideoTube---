import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { logout } from "../../store/authSlice";
import { LogOut, AlertCircle } from "lucide-react";

import api from "../../api";

export default function Logout() {
  const dispatch   = useDispatch();
  const navigate   = useNavigate();
  const user       = useSelector((state) => state.auth.user);
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
  const accessToken = useSelector((state) => state.auth.accessToken);

  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  async function handleLogout() {
    setLoading(true);
    setError("");
    try {
      await api.post("/users/logout", {}, {
        headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
      });
    } catch (err) {
      console.warn("Logout API error (continuing anyway):", err.message);
    } finally {
      dispatch(logout());
      setLoading(false);
      navigate("/login");
    }
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-t-bg flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-t-card border border-t-line rounded-2xl p-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-6">
            <span className="w-3 h-3 rounded-full bg-t-accent" />
            <span className="font-extrabold text-lg text-t-text">VideoTube</span>
          </div>
          <p className="text-t-dim mb-4">You are not currently logged in.</p>
          <button
            onClick={() => navigate("/login")}
            className="btn-accent w-full bg-t-accent hover:bg-t-hl text-white font-semibold py-2.5 rounded-lg text-sm transition-colors"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-t-bg flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-t-card border border-t-line rounded-2xl p-8">

        <div className="flex items-center justify-center gap-2 mb-6">
          <span className="w-3 h-3 rounded-full bg-t-accent" />
          <span className="font-extrabold text-lg text-t-text">VideoTube</span>
        </div>

        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 rounded-full bg-t-wash border border-t-accent flex items-center justify-center">
            <LogOut size={28} className="text-t-accent" />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-t-text text-center mb-1">Sign out</h1>
        <p className="text-sm text-t-dim text-center mb-2">
          Signed in as{" "}
          <span className="text-t-text font-medium">
            {user?.fullName || user?.username || "Unknown User"}
          </span>
        </p>
        <p className="text-sm text-t-dim text-center mb-6">
          Are you sure you want to sign out of VideoTube?
        </p>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-lg bg-t-wash border border-t-accent text-t-accent text-sm flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            {error}
          </div>
        )}

        <div className="flex flex-col gap-3">
          <button
            onClick={handleLogout}
            disabled={loading}
            className="btn-accent w-full bg-t-accent hover:bg-t-hl disabled:opacity-50 text-white font-semibold py-2.5 rounded-lg text-sm transition-colors flex items-center justify-center gap-2"
          >
            {loading && (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            )}
            {loading ? "Signing out…" : "Yes, sign me out"}
          </button>

          <button
            onClick={() => navigate(-1)}
            disabled={loading}
            className="w-full border border-t-line hover:bg-t-raised disabled:opacity-50 text-t-dim font-semibold py-2.5 rounded-lg text-sm transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}