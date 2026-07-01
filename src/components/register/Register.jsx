import { useState, useRef } from "react";
import { Eye, EyeOff, Upload, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import api from "../../api";

function getStrength(val) {
  let score = 0;
  if (val.length >= 8) score++;
  if (/[A-Z]/.test(val)) score++;
  if (/[0-9]/.test(val)) score++;
  if (/[^A-Za-z0-9]/.test(val)) score++;
  const map = [
    { label: "Weak",   color: "bg-red-500",  width: "w-1/4" },
    { label: "Fair",   color: "bg-amber-400", width: "w-2/4" },
    { label: "Good",   color: "bg-blue-400",  width: "w-3/4" },
    { label: "Strong", color: "bg-green-500", width: "w-full" },
  ];
  return map[Math.max(0, score - 1)];
}

function FilePickerBox({ label, file, onFile, onClear, accept = "image/*" }) {
  const ref = useRef();
  const preview = file ? URL.createObjectURL(file) : null;
  return (
    <div>
      <label className="block text-xs font-semibold text-t-dim mb-1.5 uppercase tracking-wide">
        {label}
      </label>
      {file ? (
        <div className="relative w-fit">
          <img src={preview} alt={label} className="h-16 w-16 rounded-lg object-cover border border-t-line" />
          <button type="button" onClick={onClear}
            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-t-raised border border-t-line flex items-center justify-center text-t-dim hover:bg-t-accent hover:text-white">
            <X size={11} />
          </button>
          <p className="text-xs text-t-faint mt-1 max-w-[160px] truncate">{file.name}</p>
        </div>
      ) : (
        <button type="button" onClick={() => ref.current.click()}
          className="w-full border border-dashed border-t-line rounded-lg py-4 flex flex-col items-center gap-1.5 text-t-faint hover:border-t-accent hover:text-t-dim transition-colors">
          <Upload size={18} />
          <span className="text-xs">Click to upload</span>
        </button>
      )}
      <input ref={ref} type="file" accept={accept} className="hidden"
        onChange={e => e.target.files[0] && onFile(e.target.files[0])} />
    </div>
  );
}

export default function Register() {
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm]   = useState("");
  const [avatar, setAvatar]     = useState(null);
  const [coverImage, setCoverImage] = useState(null);
  const [showPw, setShowPw]     = useState(false);
  const [showCf, setShowCf]     = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const [success, setSuccess]   = useState("");
  const navigate = useNavigate();

  const strength = password ? getStrength(password) : null;
  const initials = fullName.trim().split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

  function validate() {
    if (!fullName || !username || !email || !password || !confirm) return "Please fill in all fields.";
    if (!avatar) return "Please upload an avatar image.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter a valid email address.";
    if (password.length < 8) return "Password must be at least 8 characters.";
    if (password !== confirm) return "Passwords do not match.";
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setError("");
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("fullName",    fullName);
      formData.append("username",    username);
      formData.append("email",       email);
      formData.append("password",    password);
      formData.append("avatar",      avatar);
      if (coverImage) formData.append("coverImage", coverImage);

      await api.post("/users/register", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setSuccess("Account created! Redirecting to login…");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-t-bg flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-t-card border border-t-line rounded-2xl p-8">

        <div className="flex items-center justify-center gap-2 mb-6">
          <span className="w-3 h-3 rounded-full bg-t-accent" />
          <span className="font-extrabold text-lg text-t-text">VideoTube</span>
        </div>

        <h1 className="text-2xl font-bold text-t-text text-center mb-1">Join VideoTube</h1>
        <p className="text-sm text-t-dim text-center mb-6">Create your free account</p>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-lg bg-t-wash border border-t-accent text-t-accent text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 px-4 py-3 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-sm">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Live channel preview */}
          {fullName.trim() && (
            <div className="flex items-center gap-3 px-3 py-2.5 bg-t-raised border border-t-line rounded-lg">
              <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0"
                style={{ background: "linear-gradient(135deg,#ef4444,#f59e0b)" }}>
                {avatar
                  ? <img src={URL.createObjectURL(avatar)} alt="avatar" className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center text-sm font-bold text-zinc-950">{initials}</div>
                }
              </div>
              <div>
                <p className="text-sm font-semibold text-t-text">{fullName.split(" ")[0]}</p>
                <p className="text-xs text-t-faint">@{username || "username"}</p>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-t-dim mb-1.5 uppercase tracking-wide">Full name</label>
            <input type="text" value={fullName} onChange={e => setFullName(e.target.value)}
              placeholder="Pratham Sharma"
              className="w-full bg-t-field border border-t-line rounded-lg px-3 py-2.5 text-sm text-t-text placeholder:text-t-faint focus:outline-none focus:border-t-accent transition-colors" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-t-dim mb-1.5 uppercase tracking-wide">Username</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-t-faint text-sm">@</span>
              <input type="text" value={username}
                onChange={e => setUsername(e.target.value.toLowerCase().replace(/\s/g, ""))}
                placeholder="pratham_dev"
                className="w-full bg-t-field border border-t-line rounded-lg pl-7 pr-3 py-2.5 text-sm text-t-text placeholder:text-t-faint focus:outline-none focus:border-t-accent transition-colors" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-t-dim mb-1.5 uppercase tracking-wide">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full bg-t-field border border-t-line rounded-lg px-3 py-2.5 text-sm text-t-text placeholder:text-t-faint focus:outline-none focus:border-t-accent transition-colors" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-t-dim mb-1.5 uppercase tracking-wide">Password</label>
            <div className="relative">
              <input type={showPw ? "text" : "password"} value={password}
                onChange={e => setPassword(e.target.value)} placeholder="Min. 8 characters"
                className="w-full bg-t-field border border-t-line rounded-lg px-3 py-2.5 pr-10 text-sm text-t-text placeholder:text-t-faint focus:outline-none focus:border-t-accent transition-colors" />
              <button type="button" onClick={() => setShowPw(p => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-t-faint hover:text-t-dim">
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {strength && (
              <div className="mt-2">
                <div className="h-1 bg-t-raised rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-300 ${strength.color} ${strength.width}`} />
                </div>
                <p className="text-xs text-t-faint mt-1">{strength.label}</p>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-t-dim mb-1.5 uppercase tracking-wide">Confirm password</label>
            <div className="relative">
              <input type={showCf ? "text" : "password"} value={confirm}
                onChange={e => setConfirm(e.target.value)} placeholder="Repeat password"
                className="w-full bg-t-field border border-t-line rounded-lg px-3 py-2.5 pr-10 text-sm text-t-text placeholder:text-t-faint focus:outline-none focus:border-t-accent transition-colors" />
              <button type="button" onClick={() => setShowCf(p => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-t-faint hover:text-t-dim">
                {showCf ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {confirm && password !== confirm && <p className="text-xs text-t-accent mt-1">Passwords do not match</p>}
            {confirm && password === confirm && confirm.length > 0 && <p className="text-xs text-green-400 mt-1">Passwords match ✓</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <FilePickerBox label="Avatar *" file={avatar} onFile={setAvatar} onClear={() => setAvatar(null)} />
            <FilePickerBox label="Cover image" file={coverImage} onFile={setCoverImage} onClear={() => setCoverImage(null)} />
          </div>

          <button type="submit" disabled={loading}
            className="btn-accent w-full bg-t-accent hover:bg-t-hl disabled:opacity-50 text-white font-semibold py-2.5 rounded-lg text-sm transition-colors flex items-center justify-center gap-2">
            {loading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="text-center text-sm text-t-dim mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-t-accent font-semibold hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}