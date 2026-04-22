import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { Loader2 } from 'lucide-react';

interface VideoPlayerProps {
  src: string;
  title: string;
  poster?: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ src, title, poster }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isBuffering, setIsBuffering] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    let hls: Hls | null = null;

    // Reset states on new source
    setIsBuffering(true);
    setHasError(false);

    // HLS.js logic for Adaptive Bitrate Streaming (Production standard)
    if (src.includes('.m3u8') && Hls.isSupported()) {
      hls = new Hls({
        capLevelToPlayerSize: true, // Saves bandwidth by not loading 4K on a 300px mobile screen
        maxMaxBufferLength: 30,     // Memory optimization
      });

      hls.loadSource(src);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setIsBuffering(false);
      });

      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) {
          console.error("HLS Error:", data);
          setHasError(true);
          setIsBuffering(false);
        }
      });
    } 
    // Native support for Safari (iOS/macOS) OR direct mp4 fallback
    else if (video.canPlayType('application/vnd.apple.mpegurl') || src.includes('.mp4')) {
      video.src = src;
      video.addEventListener('loadedmetadata', () => setIsBuffering(false));
      video.addEventListener('error', () => {
        setHasError(true);
        setIsBuffering(false);
      });
    }

    // Buffering Event Listeners for UI
    const handleWaiting = () => setIsBuffering(true);
    const handlePlaying = () => setIsBuffering(false);

    video.addEventListener('waiting', handleWaiting);
    video.addEventListener('playing', handlePlaying);

    return () => {
      if (hls) {
        hls.destroy();
      }
      video.removeEventListener('waiting', handleWaiting);
      video.removeEventListener('playing', handlePlaying);
      // Clean up native listeners
      video.removeAttribute('src');
      video.load();
    };
  }, [src]);

  return (
    <div className="relative w-full bg-black group md:rounded-[2rem] overflow-hidden md:border border-white/10 md:shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
      
      {/* 1. Custom Loading/Error Overlays (Zaroori for slow networks) */}
      {isBuffering && !hasError && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm">
          <Loader2 className="w-10 h-10 md:w-12 md:h-12 text-red-600 animate-spin mb-2" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white">Loading Engine...</span>
        </div>
      )}

      {hasError && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/80">
          <div className="text-red-500 font-black text-xl md:text-2xl mb-2">⚠ Stream Failed</div>
          <p className="text-gray-400 text-xs uppercase tracking-widest text-center px-4">
            Network error or invalid source.
          </p>
        </div>
      )}

      {/* 2. The Video Element */}
      <video
        ref={videoRef}
        controls
        playsInline // CRITICAL for iOS to prevent forced fullscreen on play
        preload="metadata" // Don't download entire video immediately, save bandwidth
        poster={poster}
        title={title}
        className={`w-full h-auto aspect-video object-contain transition-opacity duration-500 ${isBuffering ? 'opacity-50' : 'opacity-100'}`}
        controlsList="nodownload" // Basic security
      />
    </div>
  );
};