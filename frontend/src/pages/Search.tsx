import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { apiClient } from '../api/client';
import { Loader2, Search as SearchIcon, ShieldCheck, Clock, TrendingUp } from 'lucide-react';

export const Search: React.FC = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      setIsLoading(true);
      try {
        const res = await apiClient.client.get(`/videos/search?q=${encodeURIComponent(query)}`);
        setResults(res.data.videos);
      } catch (err) {
        console.error("Search failed:", err);
      } finally {
        setIsLoading(false);
      }
    };

    if (query) fetchResults();
  }, [query]);

  // Loading Skeleton / Spinner
  if (isLoading) return (
    <div className="min-h-[100dvh] bg-[#050505] flex flex-col items-center justify-center gap-4">
      <Loader2 className="w-10 h-10 md:w-12 md:h-12 text-red-600 animate-spin" />
      <p className="text-[10px] md:text-xs font-black uppercase tracking-[0.3em] text-gray-500 animate-pulse">Scouring the network...</p>
    </div>
  );

  return (
    <div className="min-h-[100dvh] bg-[#050505] text-white pt-6 md:pt-10 pb-20 px-4 sm:px-8 md:px-12 lg:px-20">
      <div className="max-w-6xl mx-auto">
        
        {/* --- Header Section --- */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mb-8 md:mb-12 border-l-4 border-red-600 pl-4 md:pl-6">
          <h1 className="text-2xl md:text-3xl font-black uppercase italic tracking-tighter leading-tight">
            Results for: <span className="text-red-500 break-words">"{query}"</span>
          </h1>
          <span className="self-start sm:self-auto text-gray-400 font-bold bg-white/5 px-3 py-1.5 rounded-lg text-[10px] md:text-xs uppercase tracking-widest border border-white/5">
            {results.length} Masterpieces
          </span>
        </div>

        {/* --- Results Section --- */}
        {results.length > 0 ? (
          <div className="flex flex-col gap-6 md:gap-8">
            {results.map((video) => {
              const creatorName = video.channel?.name || video.uploader?.username || "Creator";
              const avatarUrl = video.channel?.avatar_url || video.uploader?.avatar_url;

              return (
                <Link 
                  key={video.id} 
                  to={`/watch/${video.id}`}
                  className="flex flex-col md:flex-row gap-4 md:gap-6 group bg-white/[0.02] p-3 md:p-4 rounded-[1.5rem] md:rounded-[2rem] border border-white/5 hover:bg-white/5 hover:border-red-600/30 transition-all duration-300"
                >
                  {/* Thumbnail (Full width on mobile, fixed width on desktop) */}
                  <div className="w-full md:w-[320px] lg:w-[380px] aspect-video shrink-0 rounded-xl md:rounded-2xl overflow-hidden relative shadow-2xl bg-black">
                    <img 
                      src={video.thumbnail_url || 'https://via.placeholder.com/640x360'} 
                      alt={video.title} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-90 group-hover:opacity-100" 
                    />
                    
                    {/* Duration / Views Badge */}
                    <div className="absolute bottom-2.5 right-2.5 px-2 py-1 bg-black/80 backdrop-blur-md rounded border border-white/10 text-[9px] md:text-[10px] font-black tracking-widest uppercase flex items-center gap-1.5">
                      <TrendingUp size={10} className="text-red-500" />
                      {video.views >= 1000 ? `${(video.views/1000).toFixed(1)}K` : video.views} Views
                    </div>
                  </div>

                  {/* Details */}
                  <div className="flex-1 space-y-2.5 md:space-y-3 py-1 md:py-2 px-1 md:px-0">
                    <h3 className="text-lg md:text-xl font-black leading-tight group-hover:text-red-500 transition-colors uppercase italic line-clamp-2">
                      {video.title}
                    </h3>
                    
                    {/* Meta Row (Date + Creator) */}
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      {/* Creator Info */}
                      <div className="flex items-center gap-2">
                        <div className="h-6 w-6 md:h-7 md:w-7 rounded-lg overflow-hidden bg-neutral-900 border border-white/10">
                          {avatarUrl ? (
                            <img src={avatarUrl} className="w-full h-full object-cover" alt="" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center font-black text-[10px] text-red-500 uppercase">
                              {creatorName.charAt(0)}
                            </div>
                          )}
                        </div>
                        <span className="font-black uppercase tracking-wider text-gray-400 group-hover:text-gray-200 transition-colors flex items-center gap-1">
                          {creatorName}
                          <ShieldCheck size={14} className="text-red-600" />
                        </span>
                      </div>

                      <span className="text-gray-700 hidden sm:block">•</span>

                      {/* Date */}
                      <div className="flex items-center gap-1 text-[10px] md:text-xs font-bold text-gray-500 uppercase tracking-widest">
                         <Clock size={12} /> {new Date(video.created_at).toLocaleDateString()}
                      </div>
                    </div>

                    {/* Description - Hidden on very small screens, 2 lines on desktop */}
                    <p className="hidden sm:block text-xs md:text-sm text-gray-500 line-clamp-2 md:line-clamp-3 leading-relaxed italic mt-2 opacity-80">
                      {video.description || "The creator hasn't added a description to this masterpiece yet."}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          /* --- Empty State --- */
          <div className="text-center py-20 md:py-32 bg-white/[0.01] rounded-[2rem] md:rounded-[3rem] border-2 border-dashed border-white/5 px-4">
             <div className="w-16 h-16 md:w-20 md:h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 md:mb-6">
                <SearchIcon size={32} className="text-gray-700 md:w-10 md:h-10" />
             </div>
             <h2 className="text-xl md:text-2xl font-black uppercase italic text-gray-400">Zero Matches Found</h2>
             <p className="text-[10px] md:text-xs text-gray-600 mt-2 font-bold uppercase tracking-widest">Adjust your signal. Try searching for "Trending" or a specific creator.</p>
          </div>
        )}
      </div>
    </div>
  );
};