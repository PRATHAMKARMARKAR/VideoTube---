import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Play, Clock, Trash2 } from "lucide-react";
import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:8000/api/v1", withCredentials: true });
function authHeader() {
  const t = localStorage.getItem("vt_token") || "";
  return t ? { Authorization: `Bearer ${t}` } : {};
}

export default function WatchHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");

  useEffect(() => {
    api.get("/users/history", { headers: authHeader() })
      .then(({ data }) => setHistory(data.data || []))
      .catch(err => setError(err.response?.data?.message || "Failed to load watch history."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
      <span className="w-8 h-8 border-2 border-white/10 border-t-red-500 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="max-w-4xl mx-auto px-4 py-10">

        <div className="flex items-center gap-3 mb-8">
          <Link to="/" className="text-zinc-500 hover:text-zinc-300 flex items-center gap-1 text-sm"><ArrowLeft size={15} /> Back</Link>
          <div className="flex items-center gap-2">
            <Clock size={18} className="text-red-500" />
            <h1 className="text-2xl font-bold">Watch History</h1>
          </div>
        </div>

        {error && (
          <div className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm mb-6">{error}</div>
        )}

        {!error && history.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-zinc-500">
            <Clock size={40} className="text-zinc-700" />
            <p className="text-lg font-semibold">No watch history yet</p>
            <p className="text-sm">Videos you watch will appear here.</p>
            <Link to="/" className="mt-2 text-sm text-red-400 font-semibold hover:underline">Browse videos →</Link>
          </div>
        )}

        {history.length > 0 && (
          <div className="space-y-3">
            {history.map((video, i) => (
              <div key={video._id || i} className="flex gap-4 bg-zinc-900 border border-white/10 rounded-xl p-3 hover:border-red-500/30 transition-colors group">
                <div className="relative w-36 flex-shrink-0 aspect-video rounded-lg overflow-hidden bg-zinc-800 flex items-center justify-center text-zinc-600">
                  {video.thumbnail
                    ? <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
                    : <Play size={18} />}
                  {video.duration && (
                    <span className="absolute bottom-1 right-1 bg-black/75 text-white text-[10px] font-semibold px-1 rounded">
                      {video.duration}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0 py-1">
                  <h3 className="text-sm font-semibold text-zinc-100 line-clamp-2 group-hover:text-white">
                    {video.title || "Untitled video"}
                  </h3>
                  <p className="text-xs text-zinc-500 mt-1">
                    {video.owner?.fullName || video.owner?.username || "Unknown channel"}
                    {video.views && ` · ${video.views} views`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}