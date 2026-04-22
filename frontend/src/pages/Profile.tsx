import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore, useVideoStore } from '../store/store';
import { apiClient } from '../api/client';
import { 
  Mail, Trash2, Video as VideoIcon, Loader2, AlertCircle, Play, 
  Edit3, Save, X, User as UserIcon, Camera, LayoutDashboard,
  ShieldCheck, Users, TrendingUp
} from 'lucide-react';

export const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, getCurrentUser } = useAuthStore();
  const { videos, fetchVideos, isLoading } = useVideoStore();
  
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    username: '',
    full_name: '',
    email: ''
  });

  useEffect(() => {
    fetchVideos();
    // Refresh user data silently to get latest subscriber count
    if (isAuthenticated) getCurrentUser();
  }, [fetchVideos, isAuthenticated]);

  useEffect(() => {
    if (isEditing && user) {
      setEditForm({
        username: user.username || '',
        full_name: user.full_name || '',
        email: user.email || ''
      });
    }
  }, [isEditing, user]);

  const currentUserId = user?.id || user?._id;
  const myVideos = videos.filter(v => v.uploader_id === currentUserId);

  const handleDelete = async (e: React.MouseEvent, videoId: string) => {
    e.stopPropagation(); 
    if (!window.confirm("Are you sure you want to delete this masterpiece? This cannot be undone.")) return;
    setIsDeleting(videoId);
    try {
      await apiClient.client.delete(`/videos/${videoId}`);
      await fetchVideos(); 
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete video. Please try again.");
    } finally {
      setIsDeleting(null);
    }
  };

  const handleSaveProfile = async () => {
    if (!editForm.username || !editForm.email) return;
    setIsSaving(true);
    try {
      await apiClient.client.put('/auth/me', editForm);
      await getCurrentUser();
      setIsEditing(false);
    } catch (err: any) {
      alert(err.response?.data?.detail || "Profile update failed.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      await apiClient.client.post('/auth/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      await getCurrentUser(); 
    } catch (err) {
      console.error(err);
      alert("Failed to upload avatar.");
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  if (!isAuthenticated) { navigate('/login'); return null; }

  return (
    <div className="min-h-screen bg-[#050505] text-white py-8 md:py-12 px-4 md:px-8 lg:px-12">
      <div className="max-w-[1400px] mx-auto space-y-10 md:space-y-16">
        
        {/* --- 1. STUDIO HEADER (Profile + Stats) --- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 items-start">
          
          {/* Profile Details Card */}
          <div className="lg:col-span-2 bg-white/[0.02] backdrop-blur-xl p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] border border-white/5 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-40 md:w-64 h-40 md:h-64 bg-red-600/10 blur-[80px] md:blur-[100px] rounded-full pointer-events-none" />
            
            <div className="relative z-10 flex flex-col md:flex-row items-center gap-6 md:gap-8">
              
              {/* ✅ Avatar Section (Mobile Optimized) */}
              <div className="relative shrink-0">
                <div className="h-28 w-28 md:h-32 md:w-32 rounded-[2rem] md:rounded-[2.5rem] bg-gradient-to-br from-red-600 to-red-900 p-1 shadow-2xl border border-white/10">
                  <div className="h-full w-full bg-[#0a0a0a] rounded-[1.8rem] md:rounded-[2.3rem] flex items-center justify-center overflow-hidden relative">
                    {isUploadingAvatar ? (
                      <Loader2 className="animate-spin text-red-500 w-8 h-8" />
                    ) : user?.avatar_url ? (
                      <img src={user.avatar_url} className="w-full h-full object-cover" alt="Avatar" crossOrigin="anonymous" />
                    ) : (
                      <span className="text-4xl md:text-5xl font-black">{user?.username?.[0].toUpperCase()}</span>
                    )}
                  </div>
                </div>
                {/* Camera Button - Always accessible */}
                <label className="absolute -bottom-2 -right-2 bg-red-600 p-3 rounded-full cursor-pointer shadow-lg border-4 border-[#0a0a0a] hover:bg-red-700 active:scale-95 transition-all">
                  <Camera size={16} className="text-white" />
                  <input type="file" className="hidden" onChange={handleAvatarUpload} accept="image/*" disabled={isUploadingAvatar} />
                </label>
              </div>

              <div className="flex-1 w-full text-center md:text-left space-y-4">
                {isEditing ? (
                  <div className="space-y-3 max-w-sm mx-auto md:mx-0 animate-in fade-in zoom-in-95 duration-200">
                    <div className="relative">
                      <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <input value={editForm.full_name} onChange={e => setEditForm({...editForm, full_name: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm focus:border-red-600 outline-none transition-colors" placeholder="Display Name" />
                    </div>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <input value={editForm.email} onChange={e => setEditForm({...editForm, email: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm focus:border-red-600 outline-none transition-colors" placeholder="Email Address" />
                    </div>
                    <div className="flex gap-2 pt-2">
                      <button onClick={handleSaveProfile} disabled={isSaving} className="flex-1 py-3 bg-red-600 rounded-xl text-xs font-black uppercase tracking-widest active:scale-95 transition-transform flex justify-center items-center">
                        {isSaving ? <Loader2 size={16} className="animate-spin" /> : 'Save'}
                      </button>
                      <button onClick={() => setIsEditing(false)} className="flex-1 py-3 bg-white/5 rounded-xl text-xs font-black uppercase tracking-widest active:scale-95 transition-transform">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-col md:flex-row items-center justify-center md:justify-start gap-2 md:gap-3">
                      <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tighter italic break-words">{user?.full_name || user?.username}</h1>
                      <ShieldCheck className="text-red-500 hidden md:block" size={24} />
                    </div>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-gray-500 font-bold tracking-widest text-[10px] md:text-xs uppercase">
                      <span className="bg-white/5 px-3 py-1 rounded-lg border border-white/5">@{user?.username}</span>
                      <span className="bg-white/5 px-3 py-1 rounded-lg border border-white/5 truncate max-w-[200px]">{user?.email}</span>
                    </div>
                    <button onClick={() => setIsEditing(true)} className="mt-4 px-6 py-2.5 bg-white/5 border border-white/10 rounded-xl text-[10px] md:text-xs font-black uppercase tracking-[0.2em] hover:bg-white/10 active:scale-95 transition-all inline-flex items-center gap-2">
                      <Edit3 size={14} /> Edit Profile
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Studio Quick Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-4 lg:gap-6 h-full">
            <div className="bg-white/[0.02] border border-white/5 rounded-[2rem] p-6 flex flex-col justify-center items-center text-center shadow-lg">
                <Users className="text-red-600 mb-2" size={24} />
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Subscribers</p>
                <p className="text-3xl md:text-4xl font-black mt-1">{user?.channel?.subscriber_count || 0}</p>
            </div>
            <div className="bg-white/[0.02] border border-white/5 rounded-[2rem] p-6 flex flex-col justify-center items-center text-center shadow-lg">
                <VideoIcon className="text-red-600 mb-2" size={24} />
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Total Uploads</p>
                <p className="text-3xl md:text-4xl font-black mt-1">{myVideos.length}</p>
            </div>
          </div>
        </div>

        {/* --- 2. VIDEO LIBRARY (The Studio Grid) --- */}
        <div className="space-y-6 md:space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/5 pb-6 gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 md:p-2.5 bg-red-600 rounded-xl shadow-lg shadow-red-600/20">
                <LayoutDashboard size={20} className="text-white md:w-6 md:h-6" />
              </div>
              <h2 className="text-xl md:text-2xl font-black uppercase tracking-tighter italic">Content <span className="text-red-600">Manager</span></h2>
            </div>
            <button onClick={() => navigate('/upload')} className="w-full sm:w-auto px-8 py-3.5 md:py-3 bg-white text-black rounded-xl font-black text-xs uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all active:scale-95">
              Upload New
            </button>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="animate-spin text-red-600 w-10 h-10 md:w-12 md:h-12" />
              <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest animate-pulse">Loading Studio...</p>
            </div>
          ) : myVideos.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8">
              {myVideos.map((video) => (
                // ✅ Touch-Friendly Card
                <div 
                  key={video.id} 
                  onClick={() => navigate(`/watch/${video.id}`)}
                  className="group cursor-pointer bg-white/[0.02] border border-white/5 rounded-[1.5rem] md:rounded-[2.5rem] overflow-hidden hover:border-red-600/30 transition-all shadow-xl hover:shadow-red-600/5 flex flex-col"
                >
                  {/* Thumbnail Wrap */}
                  <div className="aspect-video relative overflow-hidden bg-[#0a0a0a]">
                    <img 
                      src={video.thumbnail_url || 'https://via.placeholder.com/640x360'} 
                      className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700" 
                      alt={video.title} 
                    />
                    
                    {/* Status Badge */}
                    <div className="absolute top-3 left-3 md:top-4 md:left-4 z-10">
                        <span className={`px-2.5 py-1 md:px-3 rounded-md md:rounded-lg text-[9px] md:text-[10px] font-black uppercase tracking-widest backdrop-blur-md border ${
                            video.status === 'ready' ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30 animate-pulse'
                        }`}>
                            {video.status === 'ready' ? 'Live' : 'Processing'}
                        </span>
                    </div>

                    {/* ✅ Play Indicator (Center) - Appears gracefully */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none">
                       <div className="p-3 md:p-4 bg-red-600/90 backdrop-blur-sm rounded-full shadow-[0_0_20px_rgba(220,38,38,0.5)] scale-75 group-hover:scale-100 transition-transform">
                          <Play fill="currentColor" className="text-white w-6 h-6 md:w-8 md:h-8 ml-1" />
                       </div>
                    </div>

                    {/* ✅ Mobile-Friendly Delete Button */}
                    <button 
                      onClick={(e) => handleDelete(e, video.id)} 
                      disabled={isDeleting === video.id}
                      className="absolute top-3 right-3 md:top-4 md:right-4 p-2.5 bg-black/70 backdrop-blur-md text-gray-300 rounded-xl hover:bg-red-600 hover:text-white transition-all border border-white/10 z-20 opacity-100 md:opacity-0 md:group-hover:opacity-100 active:scale-90"
                      title="Delete Video"
                    >
                        {isDeleting === video.id ? <Loader2 className="animate-spin w-4 h-4 md:w-5 md:h-5" /> : <Trash2 className="w-4 h-4 md:w-5 md:h-5" />}
                    </button>
                  </div>

                  {/* Video Info Footer */}
                  <div className="p-5 md:p-6 space-y-2 md:space-y-3">
                    <div className="flex justify-between items-start gap-4">
                        <h3 className="font-bold text-sm md:text-base leading-tight line-clamp-2 flex-1 group-hover:text-red-500 transition-colors">{video.title}</h3>
                    </div>
                    <div className="flex items-center justify-between">
                        <p className="text-[10px] md:text-xs text-gray-600 font-bold uppercase tracking-widest">{new Date(video.created_at).toLocaleDateString()}</p>
                        <div className="flex items-center gap-1.5 text-[10px] md:text-xs font-black text-gray-500 uppercase">
                            <TrendingUp size={12} className="text-red-500" /> {video.views}
                        </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 md:py-24 bg-white/[0.01] rounded-[2rem] md:rounded-[3rem] border-2 border-dashed border-white/5 space-y-5 px-4">
              <div className="w-16 h-16 md:w-20 md:h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto">
                <AlertCircle className="text-gray-600 w-8 h-8 md:w-10 md:h-10" />
              </div>
              <div>
                <h3 className="text-lg md:text-xl font-bold text-gray-300 mb-1">Your studio is empty</h3>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] md:tracking-[0.3em] text-gray-600">Share your first masterpiece with the world.</p>
              </div>
              <button onClick={() => navigate('/upload')} className="mt-4 px-8 py-3.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-black uppercase text-[10px] md:text-xs tracking-widest transition-all shadow-lg shadow-red-600/20 active:scale-95">
                Start Broadcast
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="h-10 md:h-20" />
    </div>
  );
};