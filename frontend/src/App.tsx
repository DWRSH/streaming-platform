import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Upload } from './pages/Upload';
import { Watch } from './pages/Watch';
import { Profile } from './pages/Profile';
import { Search } from './pages/Search'; // ✅ Naya Search page import kiya
import { useAuthStore } from './store/store';

// Protected Route Wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
};

function App() {
  const { getCurrentUser, user } = useAuthStore();

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    
    // HYDRATION FIX: Fetch user data if token exists but memory is empty
    if (token && !user) {
      getCurrentUser();
    }
  }, [getCurrentUser, user]);

  return (
    <Router>
      <div className="min-h-screen bg-[#050505] text-white selection:bg-red-600/30">
        <Navbar />
        <main>
          <Routes>
            {/* --- Public Routes --- */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/watch/:videoId" element={<Watch />} />
            <Route path="/search" element={<Search />} /> {/* ✅ Search Route Add kiya */}

            {/* --- Protected Routes --- */}
            <Route 
              path="/upload" 
              element={
                <ProtectedRoute>
                  <Upload />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/profile" 
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } 
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;