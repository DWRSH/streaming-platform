import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/store';
import { 
  AlertCircle, 
  User, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  UserPlus, 
  ChevronRight,
  BadgeCheck,
  Loader2
} from 'lucide-react';

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const { register, error, isLoading, clearError } = useAuthStore();
  
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    full_name: '',
    password: '',
    confirmPassword: ''
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');

  // Clear errors when user interacts with the form
  useEffect(() => {
    if (error || localError) {
      clearError();
      setLocalError('');
    }
  }, [formData, clearError]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');

    if (!formData.email || !formData.username || !formData.password || !formData.full_name) {
      setLocalError('All fields are required to create an account.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setLocalError('Passwords do not match.');
      return;
    }

    if (formData.password.length < 6) {
      setLocalError('Password must be at least 6 characters long.');
      return;
    }

    try {
      await register(
        formData.email, 
        formData.username, 
        formData.password, 
        formData.full_name
      );
      navigate('/login'); 
    } catch (err: any) {
      console.error("Registration encountered an error:", err);
    }
  };

  return (
    <div className="relative min-h-[100dvh] bg-[#050505] text-white flex items-center justify-center overflow-hidden py-10 px-4 sm:px-6">
      {/* Background Cinematic Lighting (Scaled for mobile) */}
      <div className="absolute top-[-10%] right-[-20%] w-[300px] md:w-[500px] h-[300px] md:h-[500px] bg-red-600/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-20%] w-[300px] md:w-[500px] h-[300px] md:h-[500px] bg-red-900/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Glassmorphism Container */}
      <div className="z-10 w-full max-w-lg p-6 sm:p-8 md:p-12 bg-white/[0.02] backdrop-blur-xl rounded-[2rem] sm:rounded-[2.5rem] border border-white/5 shadow-2xl relative">
        <div className="text-center mb-8 sm:mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-red-600/10 rounded-2xl sm:rounded-3xl mb-4 sm:mb-6 border border-red-600/20 shadow-lg shadow-red-600/10">
            <UserPlus className="w-8 h-8 sm:w-10 sm:h-10 text-red-600" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tighter mb-2 uppercase italic text-white">
            Join STREAM<span className="text-red-600">X</span>
          </h1>
          <p className="text-gray-500 font-medium text-xs sm:text-sm">Create your creator profile and start sharing</p>
        </div>

        {/* Error Notification */}
        {(error || localError) && (
          <div className="mb-6 sm:mb-8 p-3 sm:p-4 bg-red-500/10 border border-red-500/20 rounded-xl sm:rounded-2xl flex items-center gap-3 text-red-500 animate-in fade-in slide-in-from-top-2 duration-300">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span className="text-xs sm:text-sm font-bold">{localError || error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
          {/* Full Name Input */}
          <div className="group">
            <label className="block text-[9px] sm:text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-1.5 sm:mb-2 ml-1">Legal Name</label>
            <div className="relative">
              <BadgeCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600 group-focus-within:text-red-500 transition-colors" />
              <input
                name="full_name"
                type="text"
                placeholder="John Doe"
                value={formData.full_name}
                onChange={handleChange}
                autoComplete="name" // ✅ Mobile UX
                className="w-full pl-12 pr-4 py-3.5 sm:py-4 bg-white/5 rounded-xl sm:rounded-2xl border border-white/10 focus:border-red-600/50 focus:bg-white/[0.08] outline-none transition-all font-medium text-sm sm:text-base"
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {/* Username Input */}
            <div className="group">
              <label className="block text-[9px] sm:text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-1.5 sm:mb-2 ml-1">Username</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600 group-focus-within:text-red-500 transition-colors" />
                <input
                  name="username"
                  type="text"
                  placeholder="johndoe123"
                  value={formData.username}
                  onChange={handleChange}
                  autoComplete="username" // ✅ Mobile UX
                  className="w-full pl-12 pr-4 py-3.5 sm:py-4 bg-white/5 rounded-xl sm:rounded-2xl border border-white/10 focus:border-red-600/50 focus:bg-white/[0.08] outline-none transition-all font-medium text-sm sm:text-base"
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Email Input */}
            <div className="group">
              <label className="block text-[9px] sm:text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-1.5 sm:mb-2 ml-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600 group-focus-within:text-red-500 transition-colors" />
                <input
                  name="email"
                  type="email"
                  placeholder="john.doe@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email" // ✅ Mobile UX
                  className="w-full pl-12 pr-4 py-3.5 sm:py-4 bg-white/5 rounded-xl sm:rounded-2xl border border-white/10 focus:border-red-600/50 focus:bg-white/[0.08] outline-none transition-all font-medium text-sm sm:text-base"
                  disabled={isLoading}
                />
              </div>
            </div>
          </div>

          {/* Password Input */}
          <div className="group">
            <label className="block text-[9px] sm:text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-1.5 sm:mb-2 ml-1">Secure Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600 group-focus-within:text-red-500 transition-colors" />
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password" // ✅ Tells password managers to generate a password
                className="w-full pl-12 pr-12 py-3.5 sm:py-4 bg-white/5 rounded-xl sm:rounded-2xl border border-white/10 focus:border-red-600/50 focus:bg-white/[0.08] outline-none transition-all font-medium text-sm sm:text-base"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 p-2 text-gray-600 hover:text-white transition-colors active:scale-95"
              >
                {showPassword ? <EyeOff size={18} className="sm:w-5 sm:h-5" /> : <Eye size={18} className="sm:w-5 sm:h-5" />}
              </button>
            </div>
          </div>

          {/* Confirm Password Input */}
          <div className="group">
            <label className="block text-[9px] sm:text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-1.5 sm:mb-2 ml-1">Confirm Identity</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600 group-focus-within:text-red-500 transition-colors" />
              <input
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password" // ✅ Mobile UX
                className="w-full pl-12 pr-4 py-3.5 sm:py-4 bg-white/5 rounded-xl sm:rounded-2xl border border-white/10 focus:border-red-600/50 focus:bg-white/[0.08] outline-none transition-all font-medium text-sm sm:text-base"
                disabled={isLoading}
              />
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
                  Creating Account
                </>
              ) : (
                <>
                  Get Started
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </div>
          </button>
        </form>

        <div className="mt-8 sm:mt-10 pt-6 sm:pt-8 border-t border-white/5 text-center">
          <p className="text-gray-500 font-medium text-xs sm:text-sm">
            Already a creator?{' '}
            <Link to="/login" className="text-white font-bold hover:text-red-500 transition-colors underline-offset-8 hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};