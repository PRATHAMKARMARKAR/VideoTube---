import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { ArrowLeft, Play, Users, Settings, Upload, Eye, Clock } from "lucide-react";
import axios from "axios";

import api from "../../api";

export default function ChannelProfile() {
  const accessToken = useSelector((state) => state.auth.accessToken);
  const me          = useSelector((state) => state.auth.user) || {};

  function authHeader() {
    return accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
  }

  const { username: paramUsername } = useParams();
  const targetUsername = paramUsername || me.username;
  const isOwner = !paramUsername || paramUsername === me.username;

  const [channel, setChannel]   = useState(null);
  const [videos, setVideos]     = useState([]);
  const [vLoading, setVLoading] = useState(true);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState("");

  useEffect(() => {
    if (!targetUsername) {
      setError("No username found.");
      setLoading(false);
      return;
    }

    console.log("[ChannelProfile] Fetching profile for username:", targetUsername);

    api.get(`/users/c/${targetUsername}`, { headers: authHeader() })
      .then(({ data }) => {
        const channelData = data.data;
        console.log("[ChannelProfile] Channel data received:", channelData);
        setChannel(channelData);

        const channelUserId = channelData?._id;
        if (!channelUserId) { setVLoading(false); return; }

        api.get(`/videos`, {
          headers: authHeader(),
          params: { userId: channelUserId, sortBy: "createdAt", sortType: "desc", limit: 12 },
        })
          .then(({ data: vData }) => setVideos(vData.data?.docs || vData.data || []))
          .catch(() => setVideos([]))
          .finally(() => setVLoading(false));
      })
      .catch((err) => {
        setError(err.response?.data?.message || "Failed to load channel.");
        setVLoading(false);
      })
      .finally(() => setLoading(false));
  }, [targetUsername, accessToken]);

  if (loading) return (
    <div className="min-h-screen bg-t-bg flex items-center justify-center">
      <span className="w-8 h-8 border-2 border-t-line border-t-t-accent rounded-full animate-spin" />
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-t-bg flex flex-col items-center justify-center gap-4 text-t-dim">
      <p>{error}</p>
      <Link to="/" className="text-t-accent text-sm hover:underline">← Go home</Link>
    </div>
  );

  const initials = channel?.fullName?.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) || "VT";

  return (
    <div className="min-h-screen bg-t-bg text-t-text">

      {/* Cover */}
      <div className="relative h-36 md:h-48 bg-t-raised overflow-hidden">
        {channel?.coverImage
          ? <img src={channel.coverImage} alt="cover" className="w-full h-full object-cover object-center" />
          : <div className="w-full h-full bg-gradient-to-br from-t-accent/20 via-t-card to-t-raised" />
        }
        <div className="absolute inset-0 bg-gradient-to-t from-t-bg/80 to-transparent" />

        <Link to="/" className="absolute top-3 left-4 flex items-center gap-1.5 text-xs font-medium text-t-dim bg-black/50 backdrop-blur-sm px-3 py-1.5 rounded-full hover:bg-black/70 transition-colors">
          <ArrowLeft size={13} /> Back
        </Link>

        {isOwner && (
          <Link to="/settings" className="absolute top-3 right-4 flex items-center gap-1.5 text-xs font-medium text-t-dim bg-black/50 backdrop-blur-sm px-3 py-1.5 rounded-full hover:bg-black/70 transition-colors">
            <Settings size={13} /> Edit profile
          </Link>
        )}
      </div>

      {/* Profile card */}
      <div className="max-w-3xl mx-auto px-4 mt-10 md:px-6">

        {/* Avatar + name */}
        <div className="flex items-end gap-4 -mt-9 mb-5">
          <div className="w-16 h-16 md:w-20 md:h-20 rounded-full border-[3px] border-t-bg overflow-hidden flex-shrink-0 bg-gradient-to-br from-red-500 to-amber-400 flex items-center justify-center font-bold text-xl text-zinc-950 shadow-lg">
            {channel?.avatar
              ? <img src={channel.avatar} alt="avatar" className="w-full h-full object-cover" />
              : initials}
          </div>
          <div className="pb-1 flex-1 min-w-0">
            <h1 className="text-lg md:text-xl font-bold text-t-text leading-tight truncate">{channel?.fullName}</h1>
            <p className="text-sm text-t-faint">@{channel?.username}</p>
          </div>
        </div>

        {/* Stats + subscribe */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-4 text-sm text-t-dim">
            <div className="flex items-center gap-1.5">
              <Users size={14} className="text-t-faint" />
              <span className="font-semibold text-t-text">{channel?.subscribersCount ?? 0}</span>
              <span>subscribers</span>
            </div>
            <div className="w-px h-4 bg-t-line" />
            <div>
              <span className="font-semibold text-t-text">{channel?.channelsSubscribedToCount ?? 0}</span>
              <span className="ml-1">subscribed</span>
            </div>
          </div>

          {!isOwner && channel?.isSubscribed !== undefined && (
            <button className={`btn-accent text-sm font-semibold px-4 py-1.5 rounded-full transition-colors ${
              channel.isSubscribed
                ? "bg-t-raised text-t-dim hover:bg-t-card"
                : "bg-t-accent text-white hover:bg-t-hl"
            }`}>
              {channel.isSubscribed ? "Subscribed ✓" : "Subscribe"}
            </button>
          )}

          {isOwner && (
            <Link to="/settings" className="text-sm font-semibold px-4 py-1.5 rounded-full border border-t-line text-t-dim hover:bg-t-raised transition-colors">
              Edit channel
            </Link>
          )}
        </div>

        {/* Videos */}
        <div className="border-t border-t-line pt-5 pb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-t-faint uppercase tracking-wide">
              Videos {!vLoading && <span className="text-t-faint normal-case font-normal ml-1">({videos.length})</span>}
            </h2>
            {isOwner && (
              <Link to="/upload" className="flex items-center gap-1.5 text-xs font-semibold bg-t-accent hover:bg-t-hl text-white px-3 py-1.5 rounded-full transition-colors">
                <Upload size={12} /> Upload video
              </Link>
            )}
          </div>

          {/* Skeletons */}
          {vLoading && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[1,2,3,4,5,6].map(i => (
                <div key={i} className="rounded-xl overflow-hidden bg-t-card border border-t-line animate-pulse">
                  <div className="aspect-video bg-t-raised" />
                  <div className="p-2.5">
                    <div className="h-2.5 bg-t-raised rounded-full w-3/4 mb-1.5" />
                    <div className="h-2 bg-t-raised rounded-full w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Empty */}
          {!vLoading && videos.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-t-faint">
              <div className="w-12 h-12 rounded-full bg-t-card border border-t-line flex items-center justify-center">
                <Play size={20} />
              </div>
              <p className="text-sm font-medium">No videos yet</p>
              {isOwner && (
                <Link to="/upload" className="text-xs text-t-accent hover:underline font-semibold">
                  Upload your first video →
                </Link>
              )}
            </div>
          )}

          {/* Grid */}
          {!vLoading && videos.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {videos.map(video => (
                <Link key={video._id} to={`/watch/${video._id}`}
                  className="t-card-glow rounded-xl overflow-hidden bg-t-card border border-t-line group cursor-pointer hover:border-t-accent transition-colors">
                  <div className="relative aspect-video bg-t-raised overflow-hidden">
                    {video.thumbnail
                      ? <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      : <div className="w-full h-full flex items-center justify-center text-t-faint group-hover:text-t-dim transition-colors"><Play size={18} /></div>
                    }
                    {video.duration && (
                      <span className="absolute bottom-1.5 right-1.5 bg-black/80 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded">
                        {Math.floor(video.duration / 60)}:{String(Math.floor(video.duration % 60)).padStart(2, "0")}
                      </span>
                    )}
                    {!video.isPublished && (
                      <span className="absolute top-1.5 left-1.5 bg-amber-500/90 text-zinc-950 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wide">Draft</span>
                    )}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <div className="w-9 h-9 rounded-full bg-white/90 flex items-center justify-center text-zinc-900">
                        <Play size={14} fill="currentColor" />
                      </div>
                    </div>
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-semibold text-t-text line-clamp-2 leading-snug mb-1.5">{video.title}</p>
                    <div className="flex items-center gap-2 text-[10px] text-t-faint">
                      {video.views !== undefined && (
                        <span className="flex items-center gap-0.5"><Eye size={10} /> {video.views} views</span>
                      )}
                      {video.createdAt && (
                        <span className="flex items-center gap-0.5">
                          <Clock size={10} />
                          {new Date(video.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}