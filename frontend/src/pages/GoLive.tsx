import React, { useState } from 'react';
import { useAuthStore } from '../store/store';
import { apiClient } from '../api/client';
import { Radio, Copy, Check, Zap, AlertTriangle } from 'lucide-react';

export const GoLive: React.FC = () => {
  const [streamData, setStreamData] = useState<{url: string, key: string} | null>(null);
  const [copied, setCopied] = useState(false);

  const startSession = async () => {
    // Call the backend to get keys
    const res = await apiClient.post('/live/create-session', {});
    setStreamData({ url: res.data.stream_url, key: res.data.stream_key });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-12">
          <div className="p-3 bg-red-600 rounded-2xl animate-pulse">
            <Radio className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-black tracking-tighter uppercase italic">
            Live <span className="text-red-600">Control Room</span>
          </h1>
        </div>

        {!streamData ? (
          <div className="glass-effect p-12 rounded-[2.5rem] border border-white/5 text-center">
            <h2 className="text-2xl font-bold mb-4">Ready to go live?</h2>
            <p className="text-gray-500 mb-8 max-w-md mx-auto">
              Click the button below to generate your unique stream keys and start broadcasting to StreamX.
            </p>
            <button 
              onClick={startSession}
              className="px-12 py-4 bg-red-600 rounded-2xl font-black uppercase tracking-widest hover:bg-red-700 transition-all shadow-xl shadow-red-600/20"
            >
              Initialize Stream
            </button>
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            {/* Connection Details */}
            <div className="glass-effect p-8 rounded-[2rem] border border-white/5 space-y-6">
              <div className="flex items-center gap-3 text-yellow-500 bg-yellow-500/10 p-4 rounded-xl border border-yellow-500/20">
                <AlertTriangle size={20} />
                <p className="text-sm font-bold uppercase tracking-tight">Keep your Stream Key secret!</p>
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3 ml-1">Server URL</label>
                <div className="flex gap-2">
                  <input readOnly value={streamData.url} className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-mono" />
                  <button onClick={() => copyToClipboard(streamData.url)} className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-all"><Copy size={18} /></button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3 ml-1">Stream Key</label>
                <div className="flex gap-2">
                  <input type="password" readOnly value={streamData.key} className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-mono text-red-500" />
                  <button onClick={() => copyToClipboard(streamData.key)} className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-all">
                    {copied ? <Check className="text-green-500" size={18} /> : <Copy size={18} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Guide Card */}
            <div className="p-8 bg-red-600/5 rounded-[2rem] border border-red-600/10">
              <div className="flex items-center gap-2 text-red-500 font-black uppercase tracking-widest text-xs mb-4">
                <Zap size={14} fill="currentColor" /> Setup Instructions
              </div>
              <ol className="list-decimal list-inside space-y-3 text-gray-400 text-sm font-medium">
                <li>Open <span className="text-white">OBS Studio</span> or your favorite streaming software.</li>
                <li>Go to <span className="text-white">Settings {">"} Stream</span>.</li>
                <li>Set Service to <span className="text-white">Custom</span>.</li>
                <li>Paste the Server URL and Stream Key provided above.</li>
                <li>Click <span className="text-white">Start Streaming</span> to go live on StreamX!</li>
              </ol>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};