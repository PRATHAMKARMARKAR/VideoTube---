import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Upload, X, ArrowLeft, Check } from "lucide-react";
import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:8000/api/v1", withCredentials: true });

function authHeader() {
  const token = localStorage.getItem("vt_token") || "";
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function Toast({ msg, type }) {
  if (!msg) return null;
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium shadow-2xl transition-all
      ${type === "success" ? "bg-green-500/10 border-green-500/30 text-green-400" : "bg-red-500/10 border-red-500/30 text-red-400"}`}>
      {type === "success" ? <Check size={15} /> : "✕"} {msg}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6 space-y-5">
      <h2 className="text-base font-bold text-zinc-100 border-b border-white/10 pb-3">{title}</h2>
      {children}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-zinc-400 mb-1.5 uppercase tracking-wide">{label}</label>
      {children}
    </div>
  );
}

function TextInput({ value, onChange, placeholder, type = "text" }) {
  return (
    <input type={type} value={value} onChange={onChange} placeholder={placeholder}
      className="w-full bg-zinc-950 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-red-500 transition-colors" />
  );
}

function ImagePicker({ label, current, file, onFile, onClear, circle }) {
  const ref = useRef();
  const preview = file ? URL.createObjectURL(file) : current || null;
  return (
    <Field label={label}>
      <div className="flex items-center gap-4">
        {preview ? (
          <div className="relative flex-shrink-0">
            <img src={preview} alt={label} className={`object-cover border border-white/10 ${circle ? "w-16 h-16 rounded-full" : "w-24 h-14 rounded-lg"}`} />
            {file && (
              <button type="button" onClick={onClear}
                className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-zinc-700 border border-white/10 flex items-center justify-center text-zinc-300 hover:bg-red-500">
                <X size={10} />
              </button>
            )}
          </div>
        ) : (
          <div className={`bg-zinc-800 border border-white/10 flex items-center justify-center text-zinc-600 ${circle ? "w-16 h-16 rounded-full" : "w-24 h-14 rounded-lg"}`}>
            <Upload size={16} />
          </div>
        )}
        <div>
          <button type="button" onClick={() => ref.current.click()}
            className="text-xs font-semibold border border-white/10 rounded-lg px-3 py-1.5 text-zinc-300 hover:bg-white/5 transition-colors">
            {file ? "Change" : "Upload"}
          </button>
          {file && <p className="text-xs text-zinc-500 mt-1 max-w-[140px] truncate">{file.name}</p>}
        </div>
        <input ref={ref} type="file" accept="image/*" className="hidden" onChange={e => e.target.files[0] && onFile(e.target.files[0])} />
      </div>
    </Field>
  );
}

export default function Settings() {
  const user = JSON.parse(localStorage.getItem("vt_user") || "{}");

  // Account details
  const [fullName, setFullName] = useState(user.fullName || "");
  const [email, setEmail]       = useState(user.email || "");

  // Password
  const [oldPass, setOldPass]   = useState("");
  const [newPass, setNewPass]   = useState("");
  const [showOld, setShowOld]   = useState(false);
  const [showNew, setShowNew]   = useState(false);

  // Images
  const [avatarFile, setAvatarFile]         = useState(null);
  const [coverFile, setCoverFile]           = useState(null);

  const [loading, setLoading] = useState("");
  const [toast, setToast]     = useState({ msg: "", type: "" });

  function showToast(msg, type = "success") {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: "", type: "" }), 3500);
  }

  async function updateAccount(e) {
    e.preventDefault();
    if (!fullName) { showToast("Full name is required.", "error"); return; }
    setLoading("account");
    try {
      const { data } = await api.patch("/users/update-account", { fullName, email }, { headers: authHeader() });
      const updated = { ...user, ...(data.data || {}) };
      localStorage.setItem("vt_user", JSON.stringify(updated));
      showToast("Account details updated!");
    } catch (err) {
      showToast(err.response?.data?.message || "Update failed.", "error");
    } finally { setLoading(""); }
  }

  async function updatePassword(e) {
    e.preventDefault();
    if (!oldPass || !newPass) { showToast("Fill in both password fields.", "error"); return; }
    if (newPass.length < 8)   { showToast("New password must be 8+ characters.", "error"); return; }
    setLoading("password");
    try {
      await api.post("/users/change-password", { oldPassword: oldPass, newPassword: newPass }, { headers: authHeader() });
      setOldPass(""); setNewPass("");
      showToast("Password changed successfully!");
    } catch (err) {
      showToast(err.response?.data?.message || "Password update failed.", "error");
    } finally { setLoading(""); }
  }

  async function updateAvatar(e) {
    e.preventDefault();
    if (!avatarFile) { showToast("Please select an avatar image.", "error"); return; }
    setLoading("avatar");
    try {
      const fd = new FormData();
      fd.append("avatar", avatarFile);
      const { data } = await api.patch("/users/avatar", fd, {
        headers: { ...authHeader(), "Content-Type": "multipart/form-data" },
      });
      const updated = { ...user, avatar: data.data?.avatar || user.avatar };
      localStorage.setItem("vt_user", JSON.stringify(updated));
      setAvatarFile(null);
      showToast("Avatar updated!");
    } catch (err) {
      showToast(err.response?.data?.message || "Avatar update failed.", "error");
    } finally { setLoading(""); }
  }

  async function updateCover(e) {
    e.preventDefault();
    if (!coverFile) { showToast("Please select a cover image.", "error"); return; }
    setLoading("cover");
    try {
      const fd = new FormData();
      fd.append("coverImage", coverFile);
      const { data } = await api.patch("/users/cover-image", fd, {
        headers: { ...authHeader(), "Content-Type": "multipart/form-data" },
      });
      const updated = { ...user, coverImage: data.data?.coverImage || user.coverImage };
      localStorage.setItem("vt_user", JSON.stringify(updated));
      setCoverFile(null);
      showToast("Cover image updated!");
    } catch (err) {
      showToast(err.response?.data?.message || "Cover update failed.", "error");
    } finally { setLoading(""); }
  }

  function Spinner() {
    return <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block" />;
  }

  function SaveBtn({ id, label }) {
    return (
      <button type="submit" disabled={loading === id}
        className="flex items-center gap-2 bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white font-semibold text-sm px-5 py-2.5 rounded-lg transition-colors">
        {loading === id && <Spinner />}
        {loading === id ? "Saving…" : label}
      </button>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">

        <div className="flex items-center gap-3 mb-2">
          <Link to="/" className="text-zinc-500 hover:text-zinc-300 flex items-center gap-1 text-sm"><ArrowLeft size={15} /> Back</Link>
          <h1 className="text-2xl font-bold text-zinc-100">Settings</h1>
        </div>

        {/* Account Details */}
        <Section title="Account Details">
          <form onSubmit={updateAccount} className="space-y-4">
            <Field label="Full name">
              <TextInput value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Your full name" />
            </Field>
            <Field label="Email">
              <TextInput type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@example.com" />
            </Field>
            <SaveBtn id="account" label="Save changes" />
          </form>
        </Section>

        {/* Change Password */}
        <Section title="Change Password">
          <form onSubmit={updatePassword} className="space-y-4">
            <Field label="Current password">
              <div className="relative">
                <input type={showOld ? "text" : "password"} value={oldPass} onChange={e => setOldPass(e.target.value)}
                  placeholder="Current password"
                  className="w-full bg-zinc-950 border border-white/10 rounded-lg px-3 py-2.5 pr-10 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-red-500 transition-colors" />
                <button type="button" onClick={() => setShowOld(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300">
                  {showOld ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </Field>
            <Field label="New password">
              <div className="relative">
                <input type={showNew ? "text" : "password"} value={newPass} onChange={e => setNewPass(e.target.value)}
                  placeholder="Min. 8 characters"
                  className="w-full bg-zinc-950 border border-white/10 rounded-lg px-3 py-2.5 pr-10 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-red-500 transition-colors" />
                <button type="button" onClick={() => setShowNew(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300">
                  {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </Field>
            <SaveBtn id="password" label="Update password" />
          </form>
        </Section>

        {/* Avatar */}
        <Section title="Profile Avatar">
          <form onSubmit={updateAvatar} className="space-y-4">
            <ImagePicker label="Avatar image" current={user.avatar} file={avatarFile} onFile={setAvatarFile} onClear={() => setAvatarFile(null)} circle />
            <SaveBtn id="avatar" label="Update avatar" />
          </form>
        </Section>

        {/* Cover Image */}
        <Section title="Channel Cover Image">
          <form onSubmit={updateCover} className="space-y-4">
            <ImagePicker label="Cover image" current={user.coverImage} file={coverFile} onFile={setCoverFile} onClear={() => setCoverFile(null)} />
            <SaveBtn id="cover" label="Update cover" />
          </form>
        </Section>

      </div>
      <Toast msg={toast.msg} type={toast.type} />
    </div>
  );
}