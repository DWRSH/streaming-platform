// Navbar.tsx (Fixed Logo & Responsive)
import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Play, LogOut, Search, Upload, Bell, X } from 'lucide-react';
import { useAuthStore } from '../store/store';
import { apiClient } from '../api/client';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false); 
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  // Notifications fetching...
  useEffect(() => {
    if (isAuthenticated) {
      const fetchNotifications = async () => {
        try {
          const res = await apiClient.client.get('/notifications');
          setNotifications(res.data);
        } catch (err) { console.error(err); }
      };
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 60000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setIsSearchOpen(false);
    }
  };

  return (
    <nav className="sticky top-0 z-[100] w-full bg-black/80 backdrop-blur-md border-b border-white/5 px-3 md:px-8 py-3">
      <div className="max-w-[1800px] mx-auto flex items-center justify-between gap-2">
        
        {/* --- LOGO SECTION (Hamesha Visible) --- */}
        <Link to="/" className={`flex items-center gap-2 group shrink-0 ${isSearchOpen ? 'hidden sm:flex' : 'flex'}`}>
          <div className="bg-red-600 p-2 rounded-xl shadow-[0_0_15px_rgba(220,38,38,0.4)] group-hover:scale-105 transition-transform">
            <Play className="w-4 h-4 text-white" fill="currentColor" />
          </div>
          <span className="text-xl md:text-2xl font-black tracking-tighter text-white uppercase italic">
            STREAM<span className="text-red-600">X</span>
          </span>
        </Link>

        {/* --- SEARCH BAR (Mobile Responsive) --- */}
        {!isAuthPage && (
          <div className={`flex-1 flex justify-end md:justify-center ${isSearchOpen ? 'w-full' : ''}`}>
            <form 
              onSubmit={handleSearch} 
              className={`${isSearchOpen ? 'flex w-full absolute inset-0 bg-black px-4 items-center z-[110]' : 'hidden'} md:flex md:relative md:bg-transparent w-full max-w-lg transition-all duration-300`}
            >
              <div className="relative w-full">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search masterpieces..."
                  className="w-full bg-white/5 border border-white/10 rounded-full py-2.5 pl-11 pr-10 text-sm focus:outline-none focus:border-red-600 focus:bg-white/10 transition-all"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {isSearchOpen && (
                  <button type="button" onClick={() => setIsSearchOpen(false)} className="md:hidden absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <X size={18} />
                  </button>
                )}
              </div>
            </form>

            {/* Mobile Search Icon */}
            {!isSearchOpen && (
              <button 
                onClick={() => setIsSearchOpen(true)}
                className="md:hidden p-2 text-gray-400 active:scale-90"
              >
                <Search size={22} />
              </button>
            )}
          </div>
        )}

        {/* --- ACTIONS --- */}
        <div className={`flex items-center gap-1 md:gap-4 ${isSearchOpen ? 'hidden sm:flex' : 'flex'}`}>
          {isAuthenticated ? (
            <>
              <Link to="/upload" className="p-2 text-gray-400 hover:text-white transition-colors" title="Upload">
                <Upload size={20} />
              </Link>

              <div className="relative" ref={dropdownRef}>
                <button onClick={() => setShowNotifications(!showNotifications)} className="p-2 text-gray-400 relative">
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-600 text-[10px] font-black flex items-center justify-center rounded-full border-2 border-black animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>
                
                {/* Notification Dropdown (Mobile-Safe) */}
                {showNotifications && (
                  <div className="fixed sm:absolute top-[65px] right-4 sm:right-0 w-[calc(100vw-32px)] sm:w-80 bg-[#0c0c0c] border border-white/10 rounded-2xl shadow-2xl z-[120] max-h-[60vh] overflow-y-auto overflow-x-hidden">
                    <div className="p-4 border-b border-white/5 text-[10px] font-black uppercase tracking-widest text-gray-500">Notifications</div>
                    {notifications.map(n => (
                      <div key={n.id} className="p-4 border-b border-white/5 hover:bg-white/5 transition-all cursor-pointer">
                        <p className="text-xs font-bold">{n.title}</p>
                        <p className="text-[10px] text-gray-500 line-clamp-1">{n.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 pl-2 border-l border-white/10">
                <Link to="/profile" className="h-9 w-9 rounded-xl overflow-hidden border border-white/10 active:scale-90 transition-transform">
                   {user?.avatar_url ? <img src={user.avatar_url} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-red-600 flex items-center justify-center font-black">{user?.username?.[0].toUpperCase()}</div>}
                </Link>
                <button onClick={logout} className="p-2 text-gray-500 hover:text-red-500 transition-colors hidden md:block">
                  <LogOut size={20} />
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white px-2">Login</Link>
              <Link to="/register" className="bg-red-600 text-white text-[10px] font-black uppercase tracking-widest px-4 py-2.5 rounded-xl">Join</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};