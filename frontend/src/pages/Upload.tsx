import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/store';
import { apiClient } from '../api/client';
import { 
  Upload as UploadIcon, 
  AlertCircle, 
  Loader2, 
  FileVideo, 
  Zap,
  Tag,
  AlignLeft,
  Type
} from 'lucide-react';

const CATEGORIES = ["Gaming", "Coding", "Music", "Tech", "Entertainment", "Education", "News", "Lifestyle"];

export const Upload: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Gaming'); 
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0); 
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (selectedFile: File) => {
    if (!selectedFile.type.startsWith('video/')) {
      return setError('Only video files are allowed.');
    }
    setFile(selectedFile);
    setError('');
    
    // Auto-fill title from filename
    if (!title) setTitle(selectedFile.name.replace(/\.[^/.]+$/, ""));

    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
  };

  const removeFile = () => {
    setFile(null);
    setPreviewUrl(null);
    setUploadProgress(0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!title || !file) return setError('Title and Video file are required.');

    setIsLoading(true);
    setUploadProgress(10);

    try {
      // Step 1: Metadata
      const metaRes = await apiClient.client.post('/videos', {
        title,
        description,
        category,
        visibility: 'public',
        tags: []
      });

      const videoId = metaRes.data.id;
      setUploadProgress(30);

      // Step 2: Binary File
      const formData = new FormData();
      formData.append('file', file);

      await apiClient.client.post(`/videos/${videoId}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const percent = Math.round((progressEvent.loaded * 100) / (progressEvent.total || 1));
          setUploadProgress(30 + (percent * 0.7)); 
        }
      });

      setIsSuccess(true);
      setUploadProgress(100);
      setTimeout(() => navigate(`/watch/${videoId}`), 1500);

    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.detail || 'Upload failed. Please check file size.');
      setIsLoading(false);
    }
  };

  // Auth Guard
  if (!isAuthenticated) {
    return (
      <div className="min-h-[100dvh] bg-[#050505] text-white flex items-center justify-center p-6">
        <div className="text-center p-8 sm:p-10 bg-white/[0.02] backdrop-blur-xl rounded-[2rem] border border-white/5 max-w-md w-full shadow-2xl">
          <Zap className="text-red-600 w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-4 sm:mb-6" />
          <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tighter mb-2">Access Denied</h2>
          <p className="text-gray-500 mb-6 sm:mb-8 text-xs sm:text-sm font-medium">Please login to upload your masterpieces.</p>
          <button onClick={() => navigate('/login')} className="w-full py-3.5 sm:py-4 bg-red-600 rounded-xl sm:rounded-2xl font-black uppercase tracking-widest text-[10px] sm:text-xs hover:bg-red-700 transition-all shadow-lg active:scale-95">
            Sign In to StreamX
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[#050505] text-white py-8 sm:py-12 px-4 sm:px-6 relative">
      <div className="max-w-5xl mx-auto relative z-10">
        
        {/* Header */}
        <div className="mb-8 sm:mb-12 border-l-4 border-red-600 pl-4 sm:pl-6">
            <div className="flex items-center gap-2 sm:gap-3 text-red-500 font-black uppercase tracking-[0.2em] sm:tracking-[0.3em] text-[9px] sm:text-[10px] mb-1.5 sm:mb-2">
                Creator Studio
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter uppercase italic leading-tight">
                Upload <span className="text-red-600">Masterpiece</span>
            </h1>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col lg:grid lg:grid-cols-12 gap-6 sm:gap-8">
          
          {/* FILE UPLOAD ZONE: Mobile par upar dikhega (flex-col-reverse magic) */}
          <div className="order-1 lg:order-2 lg:col-span-5">
            <div 
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleFileChange(e.dataTransfer.files[0]); }}
              className={`relative w-full h-[250px] sm:h-[350px] lg:h-full lg:min-h-[450px] rounded-[2rem] sm:rounded-[2.5rem] border-2 border-dashed flex flex-col items-center justify-center overflow-hidden transition-all
                ${isDragging ? 'border-red-600 bg-red-600/5 shadow-[0_0_30px_rgba(220,38,38,0.2)]' : 'border-white/10 bg-white/[0.02] hover:bg-white/5'}`}
            >
              {!file ? (
                <div className="text-center p-6 sm:p-8">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white/5 rounded-2xl sm:rounded-3xl flex items-center justify-center mx-auto mb-4 sm:mb-6 group-hover:scale-110 transition-transform">
                    <UploadIcon className="w-8 h-8 sm:w-10 sm:h-10 text-gray-500" />
                  </div>
                  <input
                    type="file"
                    onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0])}
                    className="hidden"
                    id="file-input"
                    accept="video/*"
                    disabled={isLoading}
                  />
                  <label htmlFor="file-input" className={`cursor-pointer ${isLoading ? 'pointer-events-none opacity-50' : ''}`}>
                    <p className="text-base sm:text-lg font-black uppercase tracking-tighter mb-1">Select Video</p>
                    <p className="text-gray-500 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest hidden sm:block">Drag and drop or click</p>
                    <p className="text-gray-500 text-[9px] font-bold uppercase tracking-widest sm:hidden">Tap to browse</p>
                  </label>
                </div>
              ) : (
                <div className="relative w-full h-full group">
                  {previewUrl && <video src={previewUrl} className="w-full h-full object-cover opacity-30" muted autoPlay loop playsInline />}
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm p-4 sm:p-6">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 bg-green-500/20 rounded-xl sm:rounded-2xl flex items-center justify-center mb-3 sm:mb-4 border border-green-500/30">
                        <FileVideo className="text-green-500 w-6 h-6 sm:w-8 sm:h-8" />
                    </div>
                    <p className="text-[10px] sm:text-xs font-black truncate w-full px-6 sm:px-10 text-center uppercase tracking-widest text-white">{file.name}</p>
                    <p className="text-[9px] sm:text-[10px] text-gray-400 font-bold mt-1">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                    
                    {!isLoading && (
                        <button type="button" onClick={removeFile} className="mt-4 sm:mt-6 px-5 sm:px-6 py-2 bg-white/10 text-white rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-widest hover:bg-red-600 transition-all active:scale-95 border border-white/5">
                            Change File
                        </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* LEFT: Metadata Inputs (Mobile par neeche aayega) */}
          <div className="order-2 lg:order-1 lg:col-span-7 space-y-5 sm:space-y-6">
            <div className="bg-white/[0.02] backdrop-blur-xl p-6 sm:p-8 rounded-[2rem] border border-white/5 space-y-5 sm:space-y-6 shadow-2xl">
              
              {error && (
                <div className="p-3 sm:p-4 bg-red-500/10 border border-red-500/20 rounded-xl sm:rounded-2xl flex items-start sm:items-center gap-3 text-red-500 font-bold text-[10px] sm:text-xs uppercase tracking-widest animate-in fade-in">
                  <AlertCircle size={16} className="shrink-0 mt-0.5 sm:mt-0" /> <span className="leading-tight">{error}</span>
                </div>
              )}

              {/* Title Input */}
              <div className="space-y-2.5 sm:space-y-3">
                <label className="flex items-center gap-2 text-[9px] sm:text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1">
                  <Type size={12} className="sm:w-3.5 sm:h-3.5" /> Video Title
                </label>
                <input
                  type="text"
                  placeholder="Give it a shandar title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={isLoading}
                  className="w-full px-5 sm:px-6 py-3.5 sm:py-4 bg-black/40 rounded-xl sm:rounded-2xl border border-white/10 focus:border-red-600/50 outline-none transition-colors font-bold text-xs sm:text-sm text-white"
                />
              </div>

              {/* Category Dropdown */}
              <div className="space-y-2.5 sm:space-y-3">
                <label className="flex items-center gap-2 text-[9px] sm:text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1">
                  <Tag size={12} className="sm:w-3.5 sm:h-3.5" /> Category
                </label>
                <div className="relative">
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      disabled={isLoading}
                      className="w-full px-5 sm:px-6 py-3.5 sm:py-4 bg-black/40 rounded-xl sm:rounded-2xl border border-white/10 focus:border-red-600/50 outline-none transition-colors font-bold text-xs sm:text-sm appearance-none cursor-pointer text-white"
                    >
                    {CATEGORIES.map(cat => (
                        <option key={cat} value={cat} className="bg-[#0a0a0a] text-white py-2">{cat}</option>
                    ))}
                    </select>
                    <div className="absolute right-5 sm:right-6 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">▼</div>
                </div>
              </div>

              {/* Description Input */}
              <div className="space-y-2.5 sm:space-y-3">
                <label className="flex items-center gap-2 text-[9px] sm:text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1">
                  <AlignLeft size={12} className="sm:w-3.5 sm:h-3.5" /> Description
                </label>
                <textarea
                  placeholder="Tell us about your masterpiece..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={isLoading}
                  rows={4}
                  className="w-full px-5 sm:px-6 py-3.5 sm:py-4 bg-black/40 rounded-xl sm:rounded-2xl border border-white/10 focus:border-red-600/50 outline-none transition-colors resize-none font-medium text-xs sm:text-sm text-white"
                />
              </div>
            </div>

            {/* Submit / Progress Section */}
            <div className="pt-2 sm:pt-4">
                {isLoading ? (
                    <div className="bg-white/[0.02] p-5 sm:p-6 rounded-xl sm:rounded-2xl border border-white/5 animate-pulse">
                        <div className="flex justify-between items-center mb-2.5 sm:mb-3 px-1">
                            <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-red-500">Uploading to Cloud...</span>
                            <span className="text-[10px] sm:text-xs font-black">{Math.round(uploadProgress)}%</span>
                        </div>
                        <div className="h-1.5 sm:h-2 w-full bg-black rounded-full overflow-hidden border border-white/10">
                            <div 
                                className="h-full bg-red-600 transition-all duration-300 shadow-[0_0_15px_rgba(220,38,38,0.8)]" 
                                style={{ width: `${uploadProgress}%` }}
                            />
                        </div>
                    </div>
                ) : (
                    <button
                        type="submit"
                        disabled={isSuccess || !file}
                        className="w-full py-4 sm:py-5 bg-white text-black rounded-xl sm:rounded-2xl font-black text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.3em] hover:bg-red-600 hover:text-white transition-all shadow-xl active:scale-[0.98] disabled:opacity-30 disabled:hover:bg-white disabled:hover:text-black flex items-center justify-center gap-3"
                    >
                        Publish Video
                    </button>
                )}
            </div>
          </div>
        </form>
      </div>
      <div className="h-10 sm:h-20" />
    </div>
  );
};