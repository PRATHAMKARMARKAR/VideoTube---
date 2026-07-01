import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Upload, X, Film, Image, Check } from "lucide-react";
import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:8000/api/v1", withCredentials: true });
function authHeader() {
  const t = localStorage.getItem("vt_token") || "";
  return t ? { Authorization: `Bearer ${t}` } : {};
}

function FileDrop({ label, accept, file, onFile, onClear, icon: Icon, hint }) {
  const ref = useRef();
  const [dragging, setDragging] = useState(false);
  const preview = file && file.type.startsWith("image/") ? URL.createObjectURL(file) : null;

  function onDrop(e) {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) onFile(f);
  }

  return (
    <div>
      <label className="block text-xs font-semibold text-zinc-400 mb-1.5 uppercase tracking-wide">{label}</label>
      {file ? (
        <div className="flex items-center gap-3 px-4 py-3 bg-zinc-950 border border-green-500/30 rounded-xl">
          {preview
            ? <img src={preview} alt="preview" className="w-14 h-10 rounded-lg object-cover flex-shrink-0" />
            : <div className="w-14 h-10 rounded-lg bg-zinc-800 flex items-center justify-center flex-shrink-0"><Icon size={16} className="text-zinc-500" /></div>
          }
          <div className="flex-1 min-w-0">
            <p className="text-sm text-zinc-200 truncate font-medium">{file.name}</p>
            <p className="text-xs text-zinc-500 mt-0.5">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="flex items-center gap-1 text-xs text-green-400 font-medium"><Check size={12} /> Ready</span>
            <button type="button" onClick={onClear}
              className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 hover:bg-red-500/20 hover:text-red-400 transition-colors">
              <X size={12} />
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => ref.current.click()}
          className={`border-2 border-dashed rounded-xl py-8 flex flex-col items-center gap-2 cursor-pointer transition-all
            ${dragging ? "border-red-500 bg-red-500/5" : "border-white/10 hover:border-red-500/40 hover:bg-white/[0.02]"}`}>
          <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-500">
            <Icon size={18} />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-zinc-300">Drop file here or <span className="text-red-400">browse</span></p>
            <p className="text-xs text-zinc-600 mt-0.5">{hint}</p>
          </div>
        </div>
      )}
      <input ref={ref} type="file" accept={accept} className="hidden" onChange={e => e.target.files[0] && onFile(e.target.files[0])} />
    </div>
  );
}

function Toast({ msg, type }) {
  if (!msg) return null;
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium shadow-2xl
      ${type === "success" ? "bg-green-500/10 border-green-500/30 text-green-400" : "bg-red-500/10 border-red-500/30 text-red-400"}`}>
      {type === "success" ? <Check size={14} /> : <X size={14} />} {msg}
    </div>
  );
}

export default function UploadVideo() {
  const [title, setTitle]           = useState("");
  const [description, setDescription] = useState("");
  const [videoFile, setVideoFile]   = useState(null);
  const [thumbnail, setThumbnail]   = useState(null);
  const [loading, setLoading]       = useState(false);
  const [progress, setProgress]     = useState(0);
  const [toast, setToast]           = useState({ msg: "", type: "" });
  const navigate = useNavigate();

  function showToast(msg, type = "success") {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: "", type: "" }), 4000);
  }

  function validate() {
    if (!title.trim())  return "Title is required.";
    if (!videoFile)     return "Please select a video file.";
    if (!thumbnail)     return "Please select a thumbnail image.";
    return null;
  }

  async function handleSubmit(e) {
  e.preventDefault();

  const err = validate();
  if (err) {
    showToast(err, "error");
    return;
  }

  setLoading(true);
  setProgress(0);

  try {
    const fd = new FormData();
    fd.append("title", title.trim());
    fd.append("description", description.trim());
    fd.append("videoFile", videoFile);
    fd.append("thumbnail", thumbnail);

    const response = await api.post("/videos", fd, {
      headers: {
        ...authHeader(),
        "Content-Type": "multipart/form-data",
      },
      onUploadProgress: (e) => {
        if (e.total) {
          setProgress(Math.round((e.loaded / e.total) * 100));
        }
      },
    });

    console.log("Upload Response:", response);
    console.log("Status:", response.status);
    console.log("Headers:", response.headers);
    console.log("Data:", response.data);

    showToast("Video uploaded successfully!");
    setTimeout(() => navigate("/channel"), 1800);
  } catch (err) {
    console.error("Upload Error:", err);
    console.error("Status:", err.response?.status);
    console.error("Headers:", err.response?.headers);
    console.error("Response Data:", err.response?.data);

    showToast(
      err.response?.data?.message || "Upload failed. Please try again.",
      "error"
    );
  } finally {
    setLoading(false);
    setProgress(0);
  }
}

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="max-w-2xl mx-auto px-4 py-10">

        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Link to="/" className="text-zinc-500 hover:text-zinc-300 flex items-center gap-1 text-sm">
            <ArrowLeft size={15} /> Back
          </Link>
          <div className="flex items-center gap-2">
            <Film size={18} className="text-red-500" />
            <h1 className="text-2xl font-bold">Upload Video</h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Video file */}
          <div className="bg-zinc-900 border border-white/10 rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-bold text-zinc-300 uppercase tracking-wide">Media files</h2>
            <FileDrop
              label="Video file *"
              accept="video/*"
              file={videoFile}
              onFile={setVideoFile}
              onClear={() => { setVideoFile(null); setProgress(0); }}
              icon={Film}
              hint="MP4, MOV, AVI — up to 2GB"
            />
            <FileDrop
              label="Thumbnail *"
              accept="image/*"
              file={thumbnail}
              onFile={setThumbnail}
              onClear={() => setThumbnail(null)}
              icon={Image}
              hint="JPG, PNG — 16:9 recommended"
            />
          </div>

          {/* Details */}
          <div className="bg-zinc-900 border border-white/10 rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-bold text-zinc-300 uppercase tracking-wide">Details</h2>

            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1.5 uppercase tracking-wide">
                Title * <span className="text-zinc-600 normal-case font-normal">({title.length}/100)</span>
              </label>
              <input
                type="text"
                value={title}
                maxLength={100}
                onChange={e => setTitle(e.target.value)}
                placeholder="Give your video a catchy title…"
                className="w-full bg-zinc-950 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-red-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1.5 uppercase tracking-wide">
                Description <span className="text-zinc-600 normal-case font-normal">({description.length}/500)</span>
              </label>
              <textarea
                value={description}
                maxLength={500}
                onChange={e => setDescription(e.target.value)}
                placeholder="Tell viewers what this video is about…"
                rows={4}
                className="w-full bg-zinc-950 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-red-500 transition-colors resize-none"
              />
            </div>

          </div>

          {/* Upload progress */}
          {loading && progress > 0 && (
            <div className="bg-zinc-900 border border-white/10 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-zinc-300 font-medium">Uploading…</span>
                <span className="text-sm text-red-400 font-bold">{progress}%</span>
              </div>
              <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full bg-red-500 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          {/* Submit */}
          <button type="submit" disabled={loading}
            className="w-full bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white font-bold py-3 rounded-xl text-sm transition-colors flex items-center justify-center gap-2">
            {loading
              ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Uploading…</>
              : <><Upload size={16} /> Publish video</>
            }
          </button>
        </form>
      </div>
      <Toast msg={toast.msg} type={toast.type} />
    </div>
  );
}