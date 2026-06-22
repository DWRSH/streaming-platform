import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/store';
import { 
  AlertCircle, 
  User, 
  Lock, 
  Eye, 
  EyeOff, 
  LogIn, 
  ChevronRight,
  Loader2 
} from 'lucide-react';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, error, isLoading, clearError } = useAuthStore();
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');

  // Clear errors when the user starts typing again
  useEffect(() => {
    if (error || localError) {
      clearError();
      setLocalError('');
    }
  }, [username, password, clearError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');

    if (!username || !password) {
      setLocalError('Please enter both your username and password.');
      return;
    }

    try {
      await login(username, password);
      navigate('/');
    } catch (err: any) {
      // Error handling is managed by the store
    }
  };

  return (
    <div className="relative min-h-[100dvh] bg-[#050505] text-white flex items-center justify-center overflow-hidden py-10 px-4 sm:px-6">
      {/* Background Cinematic Lighting (Scaled for mobile) */}
      <div className="absolute top-[-10%] left-[-20%] w-[300px] md:w-[500px] h-[300px] md:h-[500px] bg-red-600/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-20%] w-[300px] md:w-[500px] h-[300px] md:h-[500px] bg-blue-900/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Glassmorphism Container */}
      <div className="z-10 w-full max-w-md p-6 sm:p-8 md:p-12 bg-white/[0.02] backdrop-blur-xl rounded-[2rem] sm:rounded-[2.5rem] border border-white/5 shadow-2xl relative">
        <div className="text-center mb-8 sm:mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-red-600/10 rounded-2xl sm:rounded-3xl mb-4 sm:mb-6 border border-red-600/20 shadow-lg shadow-red-600/10">
            <LogIn className="w-8 h-8 sm:w-10 sm:h-10 text-red-600" />
          </div>
          
          <h1 className="text-3xl sm:text-4xl font-black tracking-tighter mb-2 uppercase italic text-white">
            STREAM<span className="text-red-600">X</span> Login
          </h1>
          <p className="text-gray-500 font-medium text-xs sm:text-sm">Welcome back to the creator community</p>
        </div>

        {/* Error Notification */}
        {(error || localError) && (
          <div className="mb-6 sm:mb-8 p-3 sm:p-4 bg-red-500/10 border border-red-500/20 rounded-xl sm:rounded-2xl flex items-center gap-3 text-red-500 animate-in fade-in slide-in-from-top-2 duration-300">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span className="text-xs sm:text-sm font-bold">{localError || error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
          {/* Username Input */}
          <div className="group">
            <label className="block text-[9px] sm:text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 ml-1">Account Identity</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600 group-focus-within:text-red-500 transition-colors" />
              <input
                type="text"
                placeholder="username123"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username" // ✅ Vital for Mobile Password Managers
                className="w-full pl-12 pr-4 py-3.5 sm:py-4 bg-white/5 rounded-xl sm:rounded-2xl border border-white/10 focus:border-red-600/50 focus:bg-white/[0.08] outline-none transition-all font-medium text-sm sm:text-base"
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="group">
            <div className="flex justify-between items-center mb-2 ml-1">
              <label className="block text-[9px] sm:text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Secure Password</label>
              <Link to="/forgot-password" className="text-[9px] sm:text-[10px] font-black text-red-600 uppercase tracking-widest hover:text-white transition-colors">
                Forgot?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600 group-focus-within:text-red-500 transition-colors" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password" // ✅ Vital for Mobile Password Managers
                className="w-full pl-12 pr-14 py-3.5 sm:py-4 bg-white/5 rounded-xl sm:rounded-2xl border border-white/10 focus:border-red-600/50 focus:bg-white/[0.08] outline-none transition-all font-medium text-sm sm:text-base"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"} // ✅ Accessibility
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 p-2 text-gray-600 hover:text-white transition-colors active:scale-95"
              >
                {showPassword ? <EyeOff size={18} className="sm:w-5 sm:h-5" /> : <Eye size={18} className="sm:w-5 sm:h-5" />}
              </button>
            </div>
          </div>

          {/* Red Primary Button */}
          <button
            type="submit"
            className="group relative w-full py-4 sm:py-5 bg-red-600 rounded-xl sm:rounded-2xl font-black text-white uppercase tracking-widest hover:bg-red-700 transition-all active:scale-[0.98] disabled:opacity-50 shadow-xl shadow-red-600/20 mt-6 sm:mt-8 text-xs sm:text-sm"
            disabled={isLoading}
          >
            <div className="relative z-10 flex items-center justify-center gap-2 sm:gap-3">
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin" />
                  Authenticating
                </>
              ) : (
                <>
                  Enter StreamX
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </div>
          </button>
        </form>

        <div className="mt-8 sm:mt-10 pt-6 sm:pt-8 border-t border-white/5 text-center">
          <p className="text-gray-500 font-medium text-xs sm:text-sm">
            New to the platform?{' '}
            <Link to="/register" className="text-white font-bold hover:text-red-500 transition-colors underline-offset-8 hover:underline">
              Create Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}; 