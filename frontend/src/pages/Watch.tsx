import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { apiClient } from '../api/client';
import { useAuthStore } from '../store/store';
import { VideoPlayer } from '../components/VideoPlayer'; 
import { 
  ThumbsUp, 
  MessageSquare, 
  Send, 
  Loader2, 
  User as UserIcon,
  ShieldCheck,
  Share2,
  MoreHorizontal,
  Bell
} from 'lucide-react';

interface VideoDetail {
  id: string;
  title: string;
  description: string;
  original_url: string;
  thumbnail_url?: string;
  views: number;
  likes: number;
  is_liked: boolean;
  is_subscribed?: boolean; // Directly on the video object based on backend logic
  channel_id?: string; // Direct channel ID
  created_at: string;
  channel?: { 
    id: string;
    name: string; 
    avatar_url: string | null; 
    handle: string; 
  };
  uploader?: { username: string; avatar_url: string | null; };
}

interface Comment {
  id: string;
  text: string;
  created_at: string;
  user: { username: string; avatar_url: string | null; };
}

export const Watch: React.FC = () => {
  const { videoId } = useParams<{ videoId: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();

  const [video, setVideo] = useState<VideoDetail | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  
  const [isLoading, setIsLoading] = useState(true);
  const [isLiking, setIsLiking] = useState(false);
  const [isCommenting, setIsCommenting] = useState(false);
  const [hasLiked, setHasLiked] = useState(false);
  
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);

  useEffect(() => {
    if (!videoId) return;

    const fetchVideoData = async () => {
      setIsLoading(true);
      try {
        const videoRes = await apiClient.client.get(`/videos/${videoId}`);
        setVideo(videoRes.data);
        
        // Sync local states directly with backend response
        setHasLiked(videoRes.data.is_liked || false);
        setIsSubscribed(videoRes.data.is_subscribed || false);

        const commentsRes = await apiClient.client.get(`/videos/${videoId}/comments`);
        setComments(commentsRes.data);
      } catch (err) {
        console.error("Failed to load video:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchVideoData();
  }, [videoId]);

  // --- Actions ---

  const handleSubscribe = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    
    const targetChannelId = video?.channel_id || video?.channel?.id;
    if (!targetChannelId) return;

    setIsSubscribing(true);
    try {
      const res = await apiClient.client.post(`/channels/${targetChannelId}/subscribe`);
      setIsSubscribed(res.data.status); 
    } catch (err) {
      console.error("Subscription failed:", err);
    } finally {
      setIsSubscribing(false);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    setIsLiking(true);
    try {
      const res = await apiClient.client.post(`/videos/${videoId}/like`);
      setVideo(prev => prev ? { ...prev, likes: res.data.total_likes } : null);
      
      const justLiked = res.data.message.includes("liked") && !res.data.message.includes("unliked");
      setHasLiked(justLiked);
    } catch (err) {
      console.error("Like failed:", err);
    } finally {
      setIsLiking(false);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !newComment.trim()) return;

    setIsCommenting(true);
    try {
      await apiClient.client.post(`/videos/${videoId}/comments`, { text: newComment.trim() });
      setNewComment('');
      const commentsRes = await apiClient.client.get(`/videos/${videoId}/comments`);
      setComments(commentsRes.data);
    } catch (err) {
      console.error("Comment failed:", err);
    } finally {
      setIsCommenting(false);
    }
  };

  // --- Rendering ---

  if (isLoading) return (
    <div className="min-h-[100dvh] bg-[#050505] flex items-center justify-center">
      <Loader2 className="w-10 h-10 md:w-12 md:h-12 text-red-600 animate-spin" />
    </div>
  );

  if (!video) return <div className="min-h-[100dvh] bg-[#050505] flex items-center justify-center text-white italic">Video not found.</div>;

  const displayName = video.channel?.name || video.uploader?.username || "Creator";
  const displayAvatar = video.channel?.avatar_url || video.uploader?.avatar_url;

  return (
    <div className="min-h-[100dvh] bg-[#050505] text-white pb-20 md:px-6 lg:px-8 pt-0 md:pt-6">
      <div className="max-w-[1700px] mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        
        {/* --- LEFT COLUMN: Video Player & Metadata --- */}
        <div className="lg:col-span-2 space-y-4 md:space-y-6">
          
          <div className="sticky top-0 md:relative z-50 md:z-0 w-full bg-black md:rounded-[2rem] overflow-hidden md:border border-white/5 shadow-2xl">
            <VideoPlayer 
               src={video.original_url} 
               title={video.title} 
               poster={video.thumbnail_url} 
            />
          </div>

          <div className="px-4 md:px-0 space-y-4 md:space-y-5">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight leading-snug">{video.title}</h1>
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 md:gap-6 border-b border-white/5 pb-6">
              
              {/* Creator Info & Subscribe */}
              <div className="flex items-center justify-between sm:justify-start w-full sm:w-auto gap-4">
                <Link to={`/channel/${video.channel?.handle}`} className="flex items-center gap-3 md:gap-4 shrink-0">
                  <div className="h-10 w-10 md:h-14 md:w-14 rounded-full md:rounded-2xl overflow-hidden border border-white/10 md:border-2 bg-neutral-900 active:scale-95 transition-transform">
                    {displayAvatar ? (
                      <img src={displayAvatar} alt="" className="h-full w-full object-cover" crossOrigin="anonymous" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-black text-red-600 text-lg md:text-2xl bg-white/5 uppercase">
                        {displayName.charAt(0)}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1 md:gap-1.5">
                      <span className="font-black text-sm md:text-lg tracking-tight uppercase line-clamp-1">{displayName}</span>
                      <ShieldCheck size={16} className="text-red-500 shrink-0 md:w-[18px] md:h-[18px]" />
                    </div>
                    <p className="text-[10px] md:text-[11px] font-bold tracking-widest uppercase text-gray-500">
                      {(video.views || 0).toLocaleString()} Views
                    </p>
                  </div>
                </Link>

                <button 
                  onClick={handleSubscribe}
                  disabled={isSubscribing}
                  className={`relative z-50 sm:ml-2 px-5 py-2.5 md:px-7 md:py-3 rounded-full md:rounded-2xl font-black text-[10px] md:text-xs uppercase tracking-widest transition-all active:scale-95 shrink-0 flex items-center justify-center gap-2 min-w-[120px] cursor-pointer pointer-events-auto ${
                    isSubscribed 
                      ? 'bg-white/10 text-gray-300 hover:bg-red-600/20 hover:text-red-500 border border-transparent hover:border-red-600/30' 
                      : 'bg-white text-black hover:bg-red-600 hover:text-white shadow-xl shadow-white/5'
                  }`}
                >
                  {isSubscribing ? (
                    <Loader2 size={16} className="animate-spin md:w-5 md:h-5" />
                  ) : isSubscribed ? (
                    <>
                      <Bell size={14} className="md:w-4 md:h-4 animate-bounce" />
                      Subscribed
                    </>
                  ) : (
                    'Subscribe'
                  )}
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
                <button 
                  onClick={handleLike} 
                  disabled={isLiking} 
                  className={`flex items-center gap-2 px-4 py-2.5 md:px-6 md:py-3 rounded-full md:rounded-2xl font-black text-[10px] md:text-xs uppercase tracking-widest transition-all shrink-0 cursor-pointer ${
                    hasLiked ? 'bg-red-600 text-white shadow-lg shadow-red-600/30' : 'bg-white/5 hover:bg-white/10'
                  }`}
                >
                  {isLiking ? <Loader2 size={16} className="animate-spin md:w-[18px] md:h-[18px]" /> : <ThumbsUp size={16} className="md:w-[18px] md:h-[18px]" fill={hasLiked ? "currentColor" : "none"} />}
                  {video.likes.toLocaleString()}
                </button>

                <button className="flex items-center gap-2 px-4 py-2.5 md:px-6 md:py-3 rounded-full md:rounded-2xl font-black text-[10px] md:text-xs uppercase tracking-widest transition-all bg-white/5 hover:bg-white/10 shrink-0 hidden sm:flex cursor-pointer">
                   <Share2 size={16} className="md:w-[18px] md:h-[18px]" /> Share
                </button>

                <button className="p-2.5 md:p-3 rounded-full md:rounded-2xl bg-white/5 hover:bg-white/10 transition-all shrink-0 sm:hidden cursor-pointer">
                   <MoreHorizontal size={18} />
                </button>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white/[0.03] rounded-2xl md:rounded-[2rem] p-4 md:p-6 border border-white/5">
              <p className="text-xs md:text-sm text-gray-300 whitespace-pre-wrap leading-relaxed font-medium">
                {video.description || "No description provided."}
              </p>
            </div>
          </div>
        </div>

        {/* --- RIGHT COLUMN: Comments --- */}
        <div className="lg:col-span-1 px-4 md:px-0">
          <div className="bg-white/[0.02] md:glass-effect p-4 md:p-8 rounded-2xl md:rounded-[2.5rem] border border-white/5 h-auto lg:h-[800px] flex flex-col shadow-none md:shadow-2xl">
            <div className="flex items-center gap-3 mb-6 md:mb-8">
              <MessageSquare className="text-red-600 w-5 h-5 md:w-6 md:h-6" />
              <h2 className="text-lg md:text-xl font-black tracking-widest uppercase italic">Comments <span className="text-gray-500 text-sm ml-1">({comments.length})</span></h2>
            </div>

            <form onSubmit={handleCommentSubmit} className="flex gap-3 md:gap-4 mb-8 md:mb-10 relative">
              <div className="h-10 w-10 md:h-11 md:w-11 shrink-0 rounded-full md:rounded-xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
                {user?.avatar_url ? (
                  <img src={user.avatar_url} className="w-full h-full object-cover" alt="" crossOrigin="anonymous" />
                ) : (
                  <UserIcon size={18} className="text-gray-600 md:w-5 md:h-5" />
                )}
              </div>
              <div className="flex-1 relative">
                <input 
                  type="text" 
                  value={newComment} 
                  onChange={(e) => setNewComment(e.target.value)} 
                  placeholder="Add a comment..." 
                  className="w-full bg-transparent border-b border-white/10 py-2.5 md:py-3 px-1 text-xs md:text-sm focus:outline-none focus:border-red-600 font-bold transition-colors" 
                />
                <button type="submit" disabled={!newComment.trim() || isCommenting} className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-red-500 active:scale-90 transition-transform cursor-pointer">
                  {isCommenting ? <Loader2 className="animate-spin w-4 h-4 md:w-5 md:h-5" /> : <Send className="w-4 h-4 md:w-5 md:h-5" />}
                </button>
              </div>
            </form>

            <div className="flex-1 overflow-y-auto pr-2 space-y-6 md:space-y-8 custom-scrollbar">
              {comments.map((comment) => (
                <div key={comment.id} className="flex gap-3 md:gap-4 group">
                  <div className="h-8 w-8 md:h-10 md:w-10 shrink-0 rounded-full md:rounded-xl bg-neutral-900 border border-white/5 flex items-center justify-center overflow-hidden">
                    {comment.user.avatar_url ? (
                      <img src={comment.user.avatar_url} className="w-full h-full object-cover" alt="" crossOrigin="anonymous" />
                    ) : (
                      <span className="text-[10px] md:text-xs font-black text-gray-500 uppercase">{comment.user.username.charAt(0)}</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] md:text-xs font-black text-white group-hover:text-red-500 transition-colors uppercase tracking-widest">@{comment.user.username}</span>
                      <span className="text-[9px] text-gray-600 ml-auto">{new Date(comment.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="text-xs md:text-sm text-gray-400 font-medium leading-relaxed break-words">{comment.text}</p>
                  </div>
                </div>
              ))}
              {comments.length === 0 && (
                <div className="text-center py-10 text-gray-600 text-xs font-black uppercase tracking-widest italic">
                   Be the first to comment
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};