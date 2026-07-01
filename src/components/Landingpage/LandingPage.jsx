import { useState, useEffect } from "react";
import {
  Search, Play, Shuffle, Bell, Upload, X, Plus, LogOut,
  User, ChevronDown, Film, MessageSquare, Eye, Clock, AlertCircle,
} from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { logout } from "../../store/authSlice";

import api from "../../api";

function fmtViews(n) {
  if (!n) return "0";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}
function fmt(seconds) {
  if (!seconds) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
function timeAgo(dateStr) {
  if (!dateStr) return "";
  const diff = (Date.now() - new Date(dateStr)) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 2592000) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function Avatar({ user, size = 8 }) {
  const initials =
    user?.fullName?.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2) ||
    user?.username?.slice(0, 2).toUpperCase() || "VT";
  const px = size * 4;
  return user?.avatar ? (
    <img src={user.avatar} alt="avatar" style={{ width: px, height: px }} className="rounded-full object-cover" />
  ) : (
    <div
      style={{ width: px, height: px, background: "linear-gradient(135deg,#ef4444,#f59e0b)" }}
      className="rounded-full flex items-center justify-center text-xs font-bold text-zinc-950"
    >
      {initials}
    </div>
  );
}

function UploadDropdown() {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)}
        className="w-9 h-9 rounded-full bg-t-card border border-t-line flex items-center justify-center text-t-dim hover:text-t-text hover:border-t-accent transition-colors">
        <Plus size={16} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-44 bg-t-card border border-t-line rounded-xl shadow-2xl z-50 overflow-hidden">
            <p className="px-3 pt-2.5 pb-1 text-[10px] font-bold text-t-faint uppercase tracking-wide">Create</p>
            <Link to="/upload" onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-t-dim hover:bg-t-raised hover:text-t-text transition-colors">
              <Film size={14} className="text-t-accent" /> Upload video
            </Link>
            <Link to="/tweet" onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-t-dim hover:bg-t-raised hover:text-t-text transition-colors">
              <MessageSquare size={14} className="text-amber-400" /> New tweet
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

function UserDropdown({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full border border-t-line px-2 py-1 hover:bg-t-raised transition-colors">
        <Avatar user={user} size={7} />
        <span className="text-sm text-t-dim hidden md:block max-w-[100px] truncate">
          {user.fullName || user.username}
        </span>
        <ChevronDown size={13} className={`text-t-faint transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-52 bg-t-card border border-t-line rounded-xl shadow-2xl z-50 overflow-hidden">
            <div className="px-4 py-3 border-b border-t-line">
              <p className="text-sm font-semibold text-t-text truncate">{user.fullName || user.username}</p>
              <p className="text-xs text-t-faint truncate">@{user.username || user.email}</p>
            </div>
            <div className="py-1">
              <Link to="/channel" onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-t-dim hover:bg-t-raised hover:text-t-text transition-colors">
                <User size={14} /> My Channel
              </Link>
              <Link to="/watch-history" onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-t-dim hover:bg-t-raised hover:text-t-text transition-colors">
                <Play size={14} /> Watch History
              </Link>
              <Link to="/settings" onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-t-dim hover:bg-t-raised hover:text-t-text transition-colors">
                ⚙ Settings
              </Link>
            </div>
            <div className="border-t border-t-line py-1">
              <button onClick={onLogout}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-t-accent hover:bg-t-wash transition-colors">
                <LogOut size={14} /> Sign out
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function VideoCard({ video, fixedWidth, shuffling }) {
  const navigate = useNavigate();
  const owner = video.owner || {};
  return (
    <button
      onClick={() => navigate(`/watch/${video._id}`)}
      className={`t-card-glow group text-left rounded-xl overflow-hidden bg-t-card border border-t-line transition-all duration-300 hover:-translate-y-2 ${fixedWidth ? "w-56 flex-shrink-0" : "w-full"} ${shuffling ? "animate-pulse opacity-50 scale-95" : ""}`}
    >
      <div className="relative aspect-video bg-t-raised overflow-hidden">
        {video.thumbnail
          ? <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          : <div className="w-full h-full flex items-center justify-center text-t-faint"><Play size={20} /></div>
        }
        {video.duration && (
          <span className="absolute bottom-2 right-2 bg-black/80 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded">
            {fmt(video.duration)}
          </span>
        )}
        {!video.isPublished && (
          <span className="absolute top-2 left-2 bg-amber-500/90 text-zinc-950 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wide">
            Draft
          </span>
        )}
        <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <div className="w-11 h-11 rounded-full bg-white/90 flex items-center justify-center text-zinc-900">
            <Play size={16} fill="currentColor" />
          </div>
        </div>
      </div>
      <div className="p-3">
        <p className="text-sm font-semibold leading-snug line-clamp-2 text-t-text">{video.title}</p>
        <div className="flex items-center gap-1.5 mt-1.5 text-xs text-t-faint">
          <span className="w-4 h-4 rounded-full bg-gradient-to-br from-amber-400 to-red-500 flex-shrink-0 overflow-hidden">
            {owner.avatar && <img src={owner.avatar} alt="" className="w-full h-full object-cover" />}
          </span>
          <span className="truncate">{owner.fullName || owner.username || "Unknown"}</span>
          <span>·</span>
          <span className="flex items-center gap-0.5 flex-shrink-0"><Eye size={9} /> {fmtViews(video.views)}</span>
        </div>
        <p className="text-[10px] text-t-faint mt-0.5 flex items-center gap-1">
          <Clock size={9} /> {timeAgo(video.createdAt)}
        </p>
      </div>
    </button>
  );
}

function SkeletonCard({ fixedWidth }) {
  return (
    <div className={`rounded-xl overflow-hidden bg-t-card border border-t-line animate-pulse ${fixedWidth ? "w-56 flex-shrink-0" : "w-full"}`}>
      <div className="aspect-video bg-t-raised" />
      <div className="p-3 space-y-2">
        <div className="h-3 bg-t-raised rounded-full w-3/4" />
        <div className="h-2.5 bg-t-raised rounded-full w-1/2" />
      </div>
    </div>
  );
}

function Rail({ title, sub, videos, loading }) {
  return (
    <section className="px-6 md:px-10 py-7">
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="text-lg font-bold text-t-text">
          {title} {sub && <span className="text-t-faint font-medium text-sm ml-2">{sub}</span>}
        </h2>
      </div>
      <div className="flex gap-4 overflow-x-auto pb-2 [scrollbar-width:none]">
        {loading
          ? [1, 2, 3, 4].map((i) => <SkeletonCard key={i} fixedWidth />)
          : videos.map((v) => <VideoCard key={v._id} video={v} fixedWidth />)
        }
      </div>
    </section>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const me          = useSelector((s) => s.auth.user);
  const accessToken = useSelector((s) => s.auth.accessToken);
  const isLoggedIn  = useSelector((s) => s.auth.isLoggedIn);

  function authHeader() {
    return accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
  }

  const [latestVideos,    setLatestVideos]    = useState([]);
  const [trendingVideos,  setTrendingVideos]  = useState([]);
  const [exploreVideos,   setExploreVideos]   = useState([]);
  const [searchResults,   setSearchResults]   = useState(null);
  const [loadingLatest,   setLoadingLatest]   = useState(true);
  const [loadingTrending, setLoadingTrending] = useState(true);
  const [apiError,        setApiError]        = useState("");
  const [query,           setQuery]           = useState("");
  const [shuffling,       setShuffling]       = useState(false);

  useEffect(() => {
    setLoadingLatest(true);
    setLoadingTrending(true);
    setApiError("");

    api.get("/videos", { headers: authHeader(), params: { sortBy: "createdAt", sortType: "desc", limit: 12 } })
      .then(({ data }) => {
        const vids = data.data?.docs || data.data || [];
        setLatestVideos(vids);
      })
      .catch((err) => setApiError(err.response?.data?.message || "Could not load videos."))
      .finally(() => setLoadingLatest(false));

    api.get("/videos", { headers: authHeader(), params: { sortBy: "views", sortType: "desc", limit: 8 } })
      .then(({ data }) => {
        const vids = data.data?.docs || data.data || [];
        setTrendingVideos(vids);
        const pool = [...vids];
        const rand = [];
        while (rand.length < 6 && pool.length) {
          rand.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
        }
        setExploreVideos(rand);
      })
      .catch(() => {})
      .finally(() => setLoadingTrending(false));
  }, [accessToken]);

  async function handleSearch(e) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    try {
      const { data } = await api.get("/videos", {
        headers: authHeader(),
        params: { query: q, sortBy: "createdAt", sortType: "desc", limit: 20 },
      });
      setSearchResults({ query: q, results: data.data?.docs || data.data || [] });
    } catch {
      setSearchResults({ query: q, results: [] });
    }
  }

  function handleShuffle() {
    setShuffling(true);
    const pool = [...latestVideos, ...trendingVideos];
    const seen = new Set(); const rand = [];
    while (rand.length < 6 && pool.length) {
      const v = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      if (!seen.has(v._id)) { seen.add(v._id); rand.push(v); }
    }
    setTimeout(() => { setExploreVideos(rand); setShuffling(false); }, 280);
  }

  async function handleLogout() {
    try { await api.post("/users/logout", {}, { headers: authHeader() }); } catch (_) {}
    dispatch(logout());
    navigate("/login");
  }

  return (
    <div className="min-h-screen bg-t-bg text-t-text">

      {/* NAV */}
      <header className="t-nav sticky top-0 z-40 flex items-center gap-4 px-4 md:px-8 py-3">
        <div className="flex items-center gap-2 font-extrabold text-lg flex-shrink-0 text-t-text">
          <span className="w-3 h-3 rounded-full bg-t-accent" />
          VideoTube
        </div>

        <nav className="hidden md:flex gap-5 flex-shrink-0 text-sm font-semibold text-t-dim">
          <a href="#latest"   className="text-t-text">Home</a>
          <a href="#explore"  className="hover:text-t-text transition-colors">Explore</a>
          <a href="#trending" className="hover:text-t-text transition-colors">Trending</a>
        </nav>

        <form onSubmit={handleSearch} className="flex-1 flex justify-center min-w-0">
          <div className="w-full max-w-md flex items-center bg-t-card border border-t-line rounded-full pl-4 pr-1.5 focus-within:border-t-accent transition-colors">
            <input value={query}
              onChange={(e) => { setQuery(e.target.value); if (!e.target.value) setSearchResults(null); }}
              type="text" placeholder="Search videos, channels, topics…"
              className="flex-1 bg-transparent outline-none text-sm py-2.5 px-2 placeholder:text-t-faint text-t-text min-w-0" />
            <button type="submit" className="btn-accent w-8 h-8 rounded-full bg-t-accent flex items-center justify-center flex-shrink-0">
              <Search size={14} className="text-white" />
            </button>
          </div>
        </form>

        <div className="flex items-center gap-3 flex-shrink-0">
          <button className="w-9 h-9 rounded-full bg-t-card border border-t-line flex items-center justify-center text-t-dim">
            <Bell size={15} />
          </button>
          {isLoggedIn && <UploadDropdown />}
          {isLoggedIn && me ? (
            <UserDropdown user={me} onLogout={handleLogout} />
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="text-sm text-t-dim hover:text-t-text px-3 py-1.5 rounded-lg hover:bg-t-raised transition-colors">Sign in</Link>
              <Link to="/register" className="btn-accent text-sm bg-t-accent text-white font-semibold px-4 py-1.5 rounded-lg hover:bg-t-hl transition-colors">Join free</Link>
            </div>
          )}
        </div>
      </header>

      {/* HERO */}
      <section className="relative px-6 md:px-10 pt-14 pb-12 overflow-hidden bg-t-card">
        <div className="absolute inset-0 opacity-20 blur-3xl rounded-full w-96 h-96 -top-20 -left-10 pointer-events-none bg-t-accent" />
        <div className="relative max-w-xl">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-400 mb-3">
            <span className="text-t-accent">●</span> Discover something new
          </p>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight tracking-tight mb-4 text-t-text">
            Every video, <span className="text-t-accent t-glow-text">one tap</span> away.
          </h1>
          <p className="text-t-dim leading-relaxed mb-6 max-w-md">
            A faster, calmer home for the channels you follow and the stuff you haven't discovered yet.
          </p>
          <div className="flex gap-3 flex-wrap">
            {latestVideos[0] && (
              <button onClick={() => navigate(`/watch/${latestVideos[0]._id}`)}
                className="btn-accent flex items-center gap-2 bg-t-accent text-white font-bold text-sm px-6 py-3 rounded-lg hover:bg-t-hl active:scale-95 transition">
                <Play size={14} fill="currentColor" /> Play latest
              </button>
            )}
            <a href="#explore" className="flex items-center gap-2 bg-t-raised border border-t-line font-bold text-sm px-6 py-3 rounded-lg hover:bg-t-card transition text-t-text">
              <Shuffle size={14} /> Explore videos
            </a>
          </div>
        </div>
      </section>

      {/* API Error */}
      {apiError && (
        <div className="mx-6 md:mx-10 mt-4 flex items-center gap-2 px-4 py-3 rounded-xl bg-t-wash border border-t-accent text-t-accent text-sm">
          <AlertCircle size={15} className="shrink-0" /> {apiError}
        </div>
      )}

      {/* SEARCH RESULTS or LATEST */}
      {searchResults ? (
        <section id="latest" className="px-6 md:px-10 py-7">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="text-lg font-bold text-t-text">
              Results for "{searchResults.query}"
              <span className="text-t-faint font-normal text-sm ml-2">({searchResults.results.length} found)</span>
            </h2>
            <button onClick={() => { setSearchResults(null); setQuery(""); }}
              className="text-sm font-semibold text-t-dim hover:text-t-accent">Clear ✕</button>
          </div>
          {searchResults.results.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {searchResults.results.map((v) => <VideoCard key={v._id} video={v} />)}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-t-faint">
              <Play size={28} /><p className="text-sm">No videos found for "{searchResults.query}"</p>
            </div>
          )}
        </section>
      ) : (
        <div id="latest">
          <Rail title="Latest videos" sub="just uploaded" videos={latestVideos} loading={loadingLatest} />
        </div>
      )}

      {/* EXPLORE */}
      <section id="explore" className="px-6 md:px-10 py-7">
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="text-lg font-bold text-t-text">
            Explore <span className="text-t-faint font-medium text-sm ml-2">a fresh mix every shuffle</span>
          </h2>
          <button onClick={handleShuffle}
            className="flex items-center gap-1.5 text-sm font-bold bg-t-raised border border-t-line px-4 py-2 rounded-lg hover:bg-t-card active:scale-95 transition text-t-text">
            <Shuffle size={14} /> Shuffle
          </button>
        </div>
        <div className="hidden md:flex justify-center items-end pt-6 pb-4">
          {exploreVideos.map((v, i) => {
            const mid = (exploreVideos.length - 1) / 2;
            const offset = i - mid;
            return (
              <div key={v._id} style={{ marginLeft: i === 0 ? 0 : -56, transform: `rotate(${offset * 6}deg) translateY(${Math.abs(offset) * 10}px)`, zIndex: i, transformOrigin: "bottom center" }} className="transition-all duration-300">
                <VideoCard video={v} shuffling={shuffling} fixedWidth />
              </div>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-4 md:hidden">
          {(loadingTrending ? [1, 2, 3, 4] : exploreVideos).map((v, i) =>
            loadingTrending ? <SkeletonCard key={i} /> : <VideoCard key={v._id} video={v} shuffling={shuffling} />
          )}
        </div>
      </section>

      {/* TRENDING */}
      <div id="trending">
        <Rail title="Trending now" sub="most viewed" videos={trendingVideos} loading={loadingTrending} />
      </div>

      {/* FOOTER */}
      <footer className="px-6 md:px-10 py-10 border-t border-t-line flex flex-wrap justify-between gap-8 mt-6">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wide text-t-faint mb-3">Explore</h4>
          <ul className="space-y-2 text-sm text-t-dim">
            <li><a href="#latest"   className="hover:text-t-text transition-colors">Latest</a></li>
            <li><a href="#explore"  className="hover:text-t-text transition-colors">Explore</a></li>
            <li><a href="#trending" className="hover:text-t-text transition-colors">Trending</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wide text-t-faint mb-3">Account</h4>
          <ul className="space-y-2 text-sm text-t-dim">
            <li><Link to="/channel"       className="hover:text-t-text transition-colors">Your channel</Link></li>
            <li><Link to="/watch-history" className="hover:text-t-text transition-colors">History</Link></li>
            <li><Link to="/settings"      className="hover:text-t-text transition-colors">Settings</Link></li>
          </ul>
        </div>
        <p className="text-sm text-t-faint">VideoTube · built for demo purposes</p>
      </footer>
    </div>
  );
}