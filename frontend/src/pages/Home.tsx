import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../api/client';
import { VideoCard } from '../components/VideoCard';
import { 
  Loader2, 
  Clapperboard, 
  Flame, 
  Play, 
  TrendingUp,
  Calendar,
  Zap
} from 'lucide-react';

const CATEGORIES = ["All", "Gaming", "Coding", "Music", "Tech", "Entertainment", "Education", "News", "Lifestyle"];

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const [videos, setVideos] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchVideos = async () => {
      setIsLoading(true);
      try {
        const endpoint = selectedCategory === "All" 
          ? '/videos' 
          : `/videos?category=${encodeURIComponent(selectedCategory)}`;
        const res = await apiClient.client.get(endpoint);
        setVideos(res.data.videos || []);
      } catch (err) {
        console.error("Home fetch error:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchVideos();
  }, [selectedCategory]);

  const featuredVideo = videos.length > 0 ? videos[0] : null;
  const gridVideos = (featuredVideo && selectedCategory === "All") ? videos.slice(1) : videos;

  return (
    <div className="min-h-screen bg-[#050505] text-white pb-20">
      
      {/* --- DYNAMIC STREAMX HERO SECTION --- */}
      {featuredVideo && selectedCategory === "All" && (
        <div className="relative h-[65vh] sm:h-[75vh] lg:h-[85vh] w-full overflow-hidden mb-8 border-b border-white/5 group">
          {/* Background Image (Latest Video Thumbnail) */}
          <div className="absolute inset-0">
            <img 
              src={featuredVideo.thumbnail_url || "https://images.unsplash.com/photo-1579373903282-e61e012921b7?q=80&w=2573&auto=format&fit=crop"} 
              alt={featuredVideo.title}
              className="w-full h-full object-cover opacity-60 scale-105 group-hover:scale-100 transition-transform duration-[10s] ease-out"
            />
            {/* Dark Cinematic Gradients (Optimized for text readability on mobile) */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/60 md:via-[#050505]/40 to-transparent"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-[#050505]/90 md:from-[#050505] via-transparent to-transparent"></div>
            {/* Accent Glow */}
            <div className="absolute -bottom-20 -left-20 w-64 h-64 md:w-80 md:h-80 bg-red-600/10 rounded-full blur-[100px] md:blur-[120px]"></div>
          </div>

          {/* Hero Content */}
          <div className="relative h-full flex flex-col justify-end md:justify-center px-4 sm:px-8 md:px-16 pb-12 md:pb-0 max-w-[1900px] mx-auto space-y-5 md:space-y-7 z-10">
            
            {/* StreamX Spotlight Label */}
            <div className="flex flex-wrap items-center gap-2 md:gap-4">
                <div className="flex items-center gap-1.5 md:gap-2 text-white font-black uppercase tracking-[0.3em] md:tracking-[0.4em] text-[9px] md:text-[10px] bg-red-600 px-3 py-1 md:px-4 md:py-1.5 rounded-lg shadow-lg shadow-red-600/20">
                    <Zap size={10} className="md:w-3 md:h-3" fill="currentColor" /> Spotlight
                </div>
                <div className="flex items-center gap-1.5 md:gap-2 text-gray-300 font-bold uppercase tracking-[0.1em] md:tracking-[0.2em] text-[9px] bg-white/10 backdrop-blur-md px-2 py-1 md:px-3 md:py-1.5 rounded-lg border border-white/10">
                    <Calendar size={10} className="md:w-3 md:h-3" /> {new Date(featuredVideo.created_at).toLocaleDateString()}
                </div>
            </div>
            
            {/* Dynamic Video Title - Scaled perfectly for all devices */}
            <h1 className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-black uppercase tracking-tighter leading-[0.9] md:leading-[0.85] max-w-5xl drop-shadow-[0_10px_10px_rgba(0,0,0,0.5)]">
              {featuredVideo.title}
            </h1>
            
            {/* Dynamic Description */}
            <p className="text-gray-300 text-xs sm:text-sm md:text-xl font-medium max-w-2xl leading-relaxed line-clamp-2 md:line-clamp-3 italic opacity-90">
              {featuredVideo.description || "No description provided for this masterpiece."}
            </p>

            {/* Call to Actions - Responsive Touch Targets */}
            <div className="flex flex-wrap items-center gap-3 md:gap-5 pt-2 md:pt-6">
              <button 
                onClick={() => navigate(`/watch/${featuredVideo.id}`)}
                className="flex-1 md:flex-none flex items-center justify-center gap-2 md:gap-3 px-6 py-3.5 md:px-10 md:py-5 bg-white text-black rounded-xl md:rounded-2xl font-black uppercase tracking-widest text-[10px] md:text-xs hover:bg-red-600 hover:text-white transition-all transform hover:scale-105 active:scale-95 shadow-2xl shadow-white/10"
              >
                <Play size={16} className="md:w-5 md:h-5" fill="currentColor" /> Watch Now
              </button>
              
              <div className="hidden sm:flex items-center gap-2 md:gap-3 px-5 py-3.5 md:px-8 md:py-5 bg-white/5 backdrop-blur-md text-white rounded-xl md:rounded-2xl border border-white/10 font-black uppercase tracking-widest text-[9px] md:text-[11px] hover:bg-white/10 transition-all cursor-default">
                  Created by <span className="text-red-500 ml-1 truncate max-w-[100px] md:max-w-[200px]">@{featuredVideo.channel?.handle || 'creator'}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-[1900px] mx-auto px-4 sm:px-6 md:px-16 space-y-8 md:space-y-10 mt-4 md:mt-8">
        
        {/* --- CATEGORY CHIPS (Sticky & Mobile Scrollable) --- */}
        <div className="flex gap-2 md:gap-3 overflow-x-auto no-scrollbar pb-4 sticky top-[60px] md:top-[70px] z-40 bg-[#050505]/95 backdrop-blur-xl -mx-4 px-4 md:px-0 md:mx-0 py-3 md:py-4 border-b border-white/5 overscroll-x-contain">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2 md:px-7 md:py-3 rounded-xl md:rounded-2xl text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] md:tracking-[0.25em] transition-all whitespace-nowrap border shrink-0 ${
                selectedCategory === cat
                  ? 'bg-white text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.15)] md:scale-105'
                  : 'bg-white/5 text-gray-500 border-white/5 hover:border-white/20 hover:text-white active:scale-95'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* --- DYNAMIC SECTION TITLE --- */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2 md:mb-4">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="p-1.5 md:p-2 bg-red-600/10 rounded-lg md:rounded-xl border border-red-600/20">
                <Flame className="w-4 h-4 md:w-5 md:h-5 text-red-600" fill="currentColor" />
            </div>
            <h2 className="text-xl md:text-2xl font-black uppercase tracking-tighter italic">
                {selectedCategory === "All" ? "Fresh" : selectedCategory} <span className="text-red-600">Drops</span>
            </h2>
          </div>
          <div className="self-start sm:self-auto px-3 py-1 bg-white/5 rounded-full border border-white/5">
            <span className="text-[9px] md:text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] md:tracking-[0.3em]">{videos.length} Masterpieces</span>
          </div>
        </div>

        {/* --- VIDEO GRID --- */}
        {isLoading ? (
          <div className="h-[40vh] flex flex-col items-center justify-center gap-4 md:gap-6">
            <Loader2 className="w-8 h-8 md:w-12 md:h-12 text-red-600 animate-spin" />
            <p className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] text-gray-600 animate-pulse">Syncing Content...</p>
          </div>
        ) : gridVideos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-x-4 md:gap-x-6 gap-y-8 sm:gap-y-10 md:gap-y-16">
            {gridVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        ) : (
          <div className="h-[40vh] flex flex-col items-center justify-center text-center space-y-4 md:space-y-6 px-4">
            <div className="bg-white/5 p-8 md:p-12 rounded-[2rem] md:rounded-[4rem] border border-white/5 shadow-2xl w-full max-w-md mx-auto">
                <Clapperboard className="w-12 h-12 md:w-16 md:h-16 text-gray-800 mx-auto mb-4 md:mb-5" />
                <h3 className="text-xl md:text-2xl font-black uppercase tracking-tighter italic text-gray-400">Silence in {selectedCategory}</h3>
                <p className="text-[9px] md:text-[10px] text-gray-600 font-bold uppercase tracking-widest mt-2">No masterpieces match this genre yet.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};