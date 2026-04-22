import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Play, MoreVertical, Clock } from 'lucide-react';

export const VideoCard: React.FC<{ video: any }> = ({ video }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false); // ✅ Memory optimization
  const videoRef = useRef<HTMLVideoElement>(null);

  // Optimization: Sirf tabhi video load karo jab user hover kare
  useEffect(() => {
    let timer: any;
    if (isHovered) {
      // 300ms ka delay taaki faltu me saari videos load na ho jayein scroll karte waqt
      timer = setTimeout(() => setShouldLoadVideo(true), 300);
    } else {
      setShouldLoadVideo(false);
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      }
    }
    return () => clearTimeout(timer);
  }, [isHovered]);

  const displayName = video.channel?.name || video.uploader?.username || "Creator";
  const displayAvatar = video.channel?.avatar_url || video.uploader?.avatar_url;

  return (
    <div 
      className="flex flex-col gap-3 group w-full transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* --- THUMBNAIL CONTAINER --- */}
      <Link 
        to={`/watch/${video.id}`} 
        className="relative aspect-video w-full bg-[#111] rounded-2xl md:rounded-[1.8rem] overflow-hidden border border-white/5 group-hover:border-red-600/30 group-hover:shadow-[0_0_30px_rgba(220,38,38,0.15)] transition-all duration-500"
      >
        {/* Static Thumbnail */}
        <img 
          src={video.thumbnail_url || 'https://via.placeholder.com/640x360'} 
          className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 ${shouldLoadVideo ? 'opacity-0' : 'opacity-100'}`}
          alt={video.title}
          loading="lazy" // ✅ Performance optimization
        />

        {/* ✅ Smart Video Preview: Sirf tab render hoga jab hover hoga */}
        {shouldLoadVideo && (
          <video
            ref={videoRef}
            src={video.original_url}
            muted
            loop
            autoPlay
            playsInline
            className="absolute inset-0 w-full h-full object-cover animate-in fade-in duration-500"
          />
        )}

        {/* Duration/Views Badge */}
        <div className="absolute bottom-2.5 right-2.5 px-2 py-1 bg-black/80 backdrop-blur-md rounded-lg text-[9px] font-black uppercase tracking-widest border border-white/5">
           {video.views >= 1000 ? `${(video.views/1000).toFixed(1)}K` : video.views} Views
        </div>

        {/* Hover Play Icon (Desktop Only) */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 pointer-events-none">
          <div className="bg-red-600 p-3 rounded-full scale-50 group-hover:scale-100 transition-transform duration-300 shadow-xl">
            <Play className="text-white w-5 h-5 fill-current" />
          </div>
        </div>
      </Link>

      {/* --- DETAILS SECTION --- */}
      <div className="flex gap-3 px-1">
        {/* Avatar: Larger touch target for mobile */}
        <Link to={`/channel/${video.channel_id}`} className="shrink-0 pt-1">
          <div className="h-10 w-10 md:h-11 md:w-11 rounded-[1.1rem] overflow-hidden bg-neutral-900 border border-white/10 ring-2 ring-transparent group-hover:ring-red-600/20 transition-all">
            {displayAvatar ? (
              <img src={displayAvatar} className="h-full w-full object-cover" crossOrigin="anonymous" alt="" />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-black text-xs text-red-600 bg-white/5 uppercase">
                {displayName.charAt(0)}
              </div>
            )}
          </div>
        </Link>

        {/* Text Metadata */}
        <div className="flex flex-col flex-1 min-w-0 pr-2">
          <Link to={`/watch/${video.id}`}>
            <h3 className="text-sm md:text-base font-black text-white/90 leading-tight line-clamp-2 group-hover:text-red-500 transition-colors tracking-tight">
              {video.title}
            </h3>
          </Link>
          
          <div className="flex flex-col mt-1.5 space-y-0.5">
            <Link to={`/channel/${video.channel_id}`} className="flex items-center gap-1 group/name w-fit">
              <span className="text-[11px] font-bold text-gray-500 uppercase tracking-widest group-hover/name:text-gray-300 transition-colors truncate">
                {displayName}
              </span>
              <ShieldCheck size={12} className="text-red-600 shrink-0" />
            </Link>
            
            <div className="flex items-center gap-2 text-[10px] font-bold text-gray-600 uppercase tracking-tighter">
               <span>{new Date(video.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
               <span className="h-1 w-1 bg-gray-800 rounded-full"></span>
               <span className="flex items-center gap-1"><Clock size={10} /> Just Now</span>
            </div>
          </div>
        </div>

        {/* Options Button (Mobile-friendly dots) */}
        <button className="h-fit p-1 text-gray-600 hover:text-white transition-colors">
          <MoreVertical size={18} />
        </button>
      </div>
    </div>
  );
};