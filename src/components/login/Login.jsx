import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useDispatch } from "react-redux";
import { login } from "../../store/authSlice";

import api from "../../api";

export default function Login() {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw]     = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  function validate() {
    if (!email || !password) return "Please fill in all fields.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter a valid email address.";
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/users/login", { email, password });

      console.log("[Login] Raw API response:", data);

      const user        = data.data?.user        || data.user        || {};
      const accessToken = data.data?.accessToken || data.accessToken || "";

      console.log("[Login] Extracted user:", user);
      console.log("[Login] Extracted accessToken:", accessToken);

      dispatch(login({ user, accessToken }));
      console.log("[Login] dispatch(login) called ✔️");

      navigate("/");
    } catch (err) {
      console.error("[Login] Error:", err.response?.data || err.message);
      setError(err.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-t-bg flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-t-card border border-t-line rounded-2xl p-8">

        <div className="flex items-center justify-center gap-2 mb-6">
          <span className="w-3 h-3 rounded-full bg-t-accent" />
          <span className="font-extrabold text-lg text-t-text">VideoTube</span>
        </div>

        <h1 className="text-2xl font-bold text-t-text text-center mb-1">Welcome back</h1>
        <p className="text-sm text-t-dim text-center mb-6">Sign in to your VideoTube account</p>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-lg bg-t-wash border border-t-accent text-t-accent text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-t-dim mb-1.5 uppercase tracking-wide">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full bg-t-field border border-t-line rounded-lg px-3 py-2.5 text-sm text-t-text placeholder:text-t-faint focus:outline-none focus:border-t-accent transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-t-dim mb-1.5 uppercase tracking-wide">Password</label>
            <div className="relative">
              <input
                type={showPw ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Your password"
                className="w-full bg-t-field border border-t-line rounded-lg px-3 py-2.5 pr-10 text-sm text-t-text placeholder:text-t-faint focus:outline-none focus:border-t-accent transition-colors"
              />
              <button type="button" onClick={() => setShowPw(p => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-t-faint hover:text-t-dim">
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <div className="text-right mt-1">
              <Link to="/forgot-password" className="text-xs text-t-faint hover:text-t-accent">Forgot password?</Link>
            </div>
          </div>

          <button type="submit" disabled={loading}
            className="btn-accent w-full bg-t-accent hover:bg-t-hl disabled:opacity-50 text-white font-semibold py-2.5 rounded-lg text-sm transition-colors flex items-center justify-center gap-2">
            {loading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-t-line" />
          <span className="text-xs text-t-faint">or</span>
          <div className="flex-1 h-px bg-t-line" />
        </div>

        <button className="w-full flex items-center justify-center gap-2 border border-t-line rounded-lg py-2.5 text-sm text-t-dim hover:bg-t-raised transition-colors">
          <svg width="16" height="16" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </button>

        <p className="text-center text-sm text-t-dim mt-6">
          Don't have an account?{" "}
          <Link to="/register" className="text-t-accent font-semibold hover:underline">Create one</Link>
        </p>
      </div>
    </div>
  );
}