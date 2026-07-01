import { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import {
  Play, Pause, Volume2, VolumeX, Maximize, Minimize,
  ThumbsUp, ThumbsDown, Share2, ArrowLeft, Eye, Clock,
  MoreVertical, AlertCircle,
} from "lucide-react";
import { logout } from "../../store/authSlice";

import api from "../../api";

function fmt(seconds) {
  if (!seconds) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
function fmtViews(n) {
  if (!n) return "0";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}
function timeAgo(dateStr) {
  if (!dateStr) return "";
  const diff = (Date.now() - new Date(dateStr)) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 2592000) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function VideoPlayer({ src, poster }) {
  const videoRef  = useRef(null);
  const barRef    = useRef(null);
  const [playing, setPlaying]     = useState(false);
  const [muted,   setMuted]       = useState(false);
  const [volume,  setVolume]      = useState(1);
  const [current, setCurrent]     = useState(0);
  const [duration, setDuration]   = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [showCtrl,  setShowCtrl]  = useState(true);
  const hideTimer = useRef(null);

  function resetHide() {
    setShowCtrl(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => { if (playing) setShowCtrl(false); }, 2500);
  }

  function togglePlay() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) { v.play(); setPlaying(true); }
    else          { v.pause(); setPlaying(false); }
    resetHide();
  }

  function seek(e) {
    const bar = barRef.current;
    if (!bar || !videoRef.current) return;
    const rect  = bar.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    videoRef.current.currentTime = ratio * duration;
  }

  function toggleMute() {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  }

  function changeVolume(e) {
    const val = Number(e.target.value);
    if (!videoRef.current) return;
    videoRef.current.volume = val;
    setVolume(val);
    setMuted(val === 0);
  }

  function toggleFS() {
    const wrap = videoRef.current?.parentElement?.parentElement;
    if (!document.fullscreenElement) { wrap?.requestFullscreen(); setFullscreen(true); }
    else                              { document.exitFullscreen(); setFullscreen(false); }
  }

  const progress = duration ? (current / duration) * 100 : 0;

  return (
    <div
      className="relative w-full bg-black group select-none"
      style={{ aspectRatio: "16/9" }}
      onMouseMove={resetHide}
      onMouseLeave={() => { if (playing) setShowCtrl(false); }}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        className="w-full h-full object-contain"
        onClick={togglePlay}
        onTimeUpdate={() => setCurrent(videoRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuration(videoRef.current?.duration || 0)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); setShowCtrl(true); }}
      />

      {!playing && (
        <div className="absolute inset-0 flex items-center justify-center cursor-pointer" onClick={togglePlay}>
          <div className="w-16 h-16 rounded-full bg-black/60 border border-white/20 flex items-center justify-center backdrop-blur-sm hover:bg-black/80 transition">
            <Play size={26} className="text-white ml-1" fill="white" />
          </div>
        </div>
      )}

      <div className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent px-4 pt-8 pb-3 transition-opacity duration-300 ${showCtrl || !playing ? "opacity-100" : "opacity-0"}`}>
        <div ref={barRef} className="w-full h-1 bg-white/20 rounded-full mb-3 cursor-pointer group/bar" onClick={seek}>
          <div className="h-full bg-t-accent rounded-full relative group-hover/bar:h-1.5 transition-all" style={{ width: `${progress}%` }}>
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover/bar:opacity-100 transition" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={togglePlay} className="text-white hover:text-t-accent transition">
            {playing ? <Pause size={18} /> : <Play size={18} fill="white" />}
          </button>
          <div className="flex items-center gap-1.5">
            <button onClick={toggleMute} className="text-white hover:text-t-accent transition">
              {muted || volume === 0 ? <VolumeX size={17} /> : <Volume2 size={17} />}
            </button>
            <input type="range" min={0} max={1} step={0.05} value={muted ? 0 : volume}
              onChange={changeVolume} className="w-16 accent-[var(--accent)] cursor-pointer" />
          </div>
          <span className="text-white/70 text-xs font-mono tabular-nums ml-1">
            {fmt(current)} / {fmt(duration)}
          </span>
          <div className="flex-1" />
          <button onClick={toggleFS} className="text-white hover:text-t-accent transition">
            {fullscreen ? <Minimize size={17} /> : <Maximize size={17} />}
          </button>
        </div>
      </div>
    </div>
  );
}

function RelatedCard({ video }) {
  const navigate = useNavigate();
  return (
    <button onClick={() => navigate(`/watch/${video._id}`)}
      className="flex gap-2.5 w-full text-left group hover:bg-t-raised rounded-xl p-1.5 transition">
      <div className="relative w-36 flex-shrink-0 rounded-lg overflow-hidden bg-t-raised aspect-video">
        {video.thumbnail
          ? <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          : <div className="w-full h-full flex items-center justify-center text-t-faint"><Play size={14} /></div>
        }
        {video.duration && (
          <span className="absolute bottom-1 right-1 bg-black/80 text-white text-[9px] font-semibold px-1 py-0.5 rounded">
            {fmt(video.duration)}
          </span>
        )}
      </div>
      <div className="flex-1 min-w-0 py-0.5">
        <p className="text-xs font-semibold text-t-text line-clamp-2 leading-snug mb-1">{video.title}</p>
        <p className="text-[10px] text-t-faint truncate">{video.owner?.fullName || video.owner?.username || "Unknown"}</p>
        <p className="text-[10px] text-t-faint mt-0.5">{fmtViews(video.views)} views · {timeAgo(video.createdAt)}</p>
      </div>
    </button>
  );
}

export default function WatchPage() {
  const { videoId } = useParams();
  const navigate    = useNavigate();
  const dispatch    = useDispatch();

  const accessToken = useSelector((s) => s.auth.accessToken);
  const me          = useSelector((s) => s.auth.user);

  function authHeader() {
    return accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
  }

  const [video,    setVideo]    = useState(null);
  const [related,  setRelated]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState("");
  const [liked,    setLiked]    = useState(false);
  const [likes,    setLikes]    = useState(0);
  const [descOpen, setDescOpen] = useState(false);

  useEffect(() => {
    if (!videoId) return;
    setLoading(true);
    setError("");
    setVideo(null);

    api.get(`/videos/${videoId}`, { headers: authHeader() })
      .then(({ data }) => {
        const v = data.data;
        setVideo(v);
        setLikes(v.likesCount ?? 0);
        setLiked(v.isLiked ?? false);
        const ownerId = v.owner?._id;
        const params  = ownerId
          ? { userId: ownerId, sortBy: "createdAt", sortType: "desc", limit: 10 }
          : { sortBy: "createdAt", sortType: "desc", limit: 10 };
        return api.get(`/videos`, { headers: authHeader(), params });
      })
      .then(({ data }) => {
        const all = data.data?.docs || data.data || [];
        setRelated(all.filter((v) => v._id !== videoId));
      })
      .catch((err) => setError(err.response?.data?.message || "Failed to load video."))
      .finally(() => setLoading(false));
  }, [videoId, accessToken]);

  async function toggleLike() {
    if (!me) { navigate("/login"); return; }
    try {
      await api.post(`/likes/toggle/v/${videoId}`, {}, { headers: authHeader() });
      setLiked((prev) => !prev);
      setLikes((prev) => liked ? prev - 1 : prev + 1);
    } catch (e) {
      console.error("[WatchPage] Like error:", e.response?.data || e.message);
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-t-bg flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <span className="w-10 h-10 border-2 border-t-line border-t-t-accent rounded-full animate-spin" />
        <p className="text-t-faint text-sm">Loading video…</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-t-bg flex flex-col items-center justify-center gap-5 px-4">
      <div className="w-16 h-16 rounded-full bg-t-wash border border-t-accent flex items-center justify-center">
        <AlertCircle size={28} className="text-t-accent" />
      </div>
      <p className="text-t-text font-semibold text-center">{error}</p>
      <button onClick={() => navigate(-1)} className="text-sm text-t-accent hover:underline">← Go back</button>
    </div>
  );

  if (!video) return null;

  const owner = video.owner || {};

  return (
    <div className="min-h-screen bg-t-bg text-t-text">

      <header className="t-nav sticky top-0 z-40 flex items-center gap-3 px-4 md:px-6 py-3">
        <button onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-xs font-medium text-t-dim hover:text-t-text bg-t-raised hover:bg-t-card px-3 py-1.5 rounded-full transition">
          <ArrowLeft size={13} /> Back
        </button>
        <div className="flex items-center gap-2 font-extrabold text-base flex-shrink-0">
          <span className="w-2.5 h-2.5 rounded-full bg-t-accent" />
          <Link to="/" className="text-t-text hover:text-t-accent transition">VideoTube</Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 flex flex-col lg:flex-row gap-6">

        {/* Left: player + info */}
        <div className="flex-1 min-w-0">
          <div className="w-full rounded-xl overflow-hidden bg-black shadow-2xl">
            <VideoPlayer src={video.videoFile} poster={video.thumbnail} />
          </div>

          <h1 className="text-lg md:text-xl font-bold text-t-text mt-4 leading-snug">{video.title}</h1>

          <div className="flex flex-wrap items-center justify-between gap-3 mt-2">
            <div className="flex items-center gap-3 text-xs text-t-faint">
              <span className="flex items-center gap-1"><Eye size={12} /> {fmtViews(video.views)} views</span>
              <span className="flex items-center gap-1"><Clock size={12} /> {timeAgo(video.createdAt)}</span>
              {!video.isPublished && (
                <span className="bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Draft</span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button onClick={toggleLike}
                className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition ${liked ? "bg-t-wash border-t-accent text-t-accent" : "border-t-line text-t-dim hover:border-t-line hover:text-t-text"}`}>
                <ThumbsUp size={13} className={liked ? "fill-current" : ""} /> {likes}
              </button>
              <button className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border border-t-line text-t-dim hover:text-t-text transition">
                <ThumbsDown size={13} />
              </button>
              <button className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border border-t-line text-t-dim hover:text-t-text transition">
                <Share2 size={13} /> Share
              </button>
              <button className="w-8 h-8 rounded-full border border-t-line text-t-dim hover:text-t-text transition flex items-center justify-center">
                <MoreVertical size={14} />
              </button>
            </div>
          </div>

          <div className="mt-4 bg-t-card border border-t-line rounded-xl p-4">
            <div className="flex items-center justify-between gap-3 mb-3">
              <Link to={`/channel/${owner.username}`} className="flex items-center gap-3 group">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-amber-400 flex items-center justify-center font-bold text-sm text-zinc-950 overflow-hidden flex-shrink-0">
                  {owner.avatar
                    ? <img src={owner.avatar} alt={owner.username} className="w-full h-full object-cover" />
                    : (owner.fullName?.slice(0, 2) || owner.username?.slice(0, 2) || "VT").toUpperCase()
                  }
                </div>
                <div>
                  <p className="text-sm font-semibold text-t-text group-hover:text-t-accent transition leading-tight">
                    {owner.fullName || owner.username}
                  </p>
                  <p className="text-xs text-t-faint">@{owner.username}</p>
                </div>
              </Link>
              {me?._id !== owner._id && (
                <button className="btn-accent text-xs font-bold px-4 py-1.5 rounded-full bg-t-accent hover:bg-t-hl text-white transition">
                  Subscribe
                </button>
              )}
            </div>

            {video.description && (
              <div>
                <p className={`text-sm text-t-dim leading-relaxed whitespace-pre-line ${descOpen ? "" : "line-clamp-3"}`}>
                  {video.description}
                </p>
                {video.description.length > 120 && (
                  <button onClick={() => setDescOpen((o) => !o)}
                    className="text-xs font-semibold text-t-faint hover:text-t-dim mt-1.5 transition">
                    {descOpen ? "Show less ▲" : "Show more ▼"}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: related */}
        <div className="w-full lg:w-80 xl:w-96 flex-shrink-0">
          <h2 className="text-sm font-bold text-t-faint uppercase tracking-wide mb-3">More videos</h2>
          {related.length === 0
            ? <p className="text-xs text-t-faint">No related videos found.</p>
            : <div className="flex flex-col gap-1">{related.map((v) => <RelatedCard key={v._id} video={v} />)}</div>
          }
        </div>
      </div>
    </div>
  );
}
