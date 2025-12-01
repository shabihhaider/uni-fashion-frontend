import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { WifiOff, Menu, X } from 'lucide-react';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import WardrobePage from './pages/WardrobePage';
import UploadPage from './pages/UploadPage';
import RecommendPage from './pages/RecommendPage';
import { useAuth } from './hooks/useAuth';
import { useTheme } from './context/ThemeContext';
import { ToastProvider, useToast } from './components/Toast';
import ProtectedRoute from './components/ProtectedRoute';
import ThemeToggle from './components/ThemeToggle';

function AppContent() {
  const { isAuthenticated, logout, user } = useAuth();
  const { isDark } = useTheme();
  const location = useLocation();
  const { warning, info } = useToast();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Network status monitoring
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      info('Connection restored', 3000);
    };
    
    const handleOffline = () => {
      setIsOnline(false);
      warning('You are offline. Some features may be unavailable.', 0);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [warning, info]);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  // Handle logout with confirmation
  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Offline Banner */}
      {!isOnline && (
        <div className="bg-yellow-500 text-yellow-900 px-4 py-2 text-center text-sm font-medium flex items-center justify-center gap-2 animate-fade-in">
          <WifiOff className="w-4 h-4" />
          <span>You're offline. Some features may not work.</span>
        </div>
      )}

      {/* Navigation Bar */}
      <nav className="bg-surface/80 backdrop-blur-lg border-b border-border-color shadow-sm sticky top-0 z-40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 justify-between items-center">
            {/* Logo */}
            <Link 
              to="/" 
              className="flex items-center font-serif text-xl text-text-primary font-normal hover:text-accent transition-colors group"
            >
              <span className="relative">
                Stylence
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-accent transition-all duration-300 group-hover:w-full"></span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-6">
              <ThemeToggle />

              {isAuthenticated ? (
                <>
                  <NavLink to="/wardrobe">Wardrobe</NavLink>
                  <NavLink to="/upload">Upload</NavLink>
                  <NavLink to="/recommend">Recommend</NavLink>
                  
                  {/* User Menu */}
                  <div className="flex items-center gap-3 pl-4 border-l border-border-color">
                    <span className="text-sm text-text-muted">
                      {user?.username || 'User'}
                    </span>
                    <button 
                      onClick={handleLogout}
                      className="text-text-secondary hover:text-accent transition-colors text-sm tracking-wide"
                    >
                      Logout
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <NavLink to="/login">Login</NavLink>
                  <NavLink to="/register">Register</NavLink>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="flex items-center gap-3 md:hidden">
              <ThemeToggle />
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-text-secondary hover:text-accent transition-colors p-2"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-border-color animate-fade-in">
              <div className="flex flex-col gap-3">
                {isAuthenticated ? (
                  <>
                    <MobileNavLink to="/wardrobe">Wardrobe</MobileNavLink>
                    <MobileNavLink to="/upload">Upload</MobileNavLink>
                    <MobileNavLink to="/recommend">Recommend</MobileNavLink>
                    <div className="pt-3 border-t border-border-color">
                      <p className="text-sm text-text-muted mb-2 px-3">
                        {user?.username || 'User'}
                      </p>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-3 py-2 text-text-secondary hover:text-accent hover:bg-accent/5 transition-colors text-sm"
                      >
                        Logout
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <MobileNavLink to="/login">Login</MobileNavLink>
                    <MobileNavLink to="/register">Register</MobileNavLink>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-8 bg-editorial-gradient-alt">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route 
            path="/" 
            element={<HomePage />} 
          />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/wardrobe" element={<WardrobePage />} />
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/recommend" element={<RecommendPage />} />
          </Route>
        </Routes>
      </main>

      {/* Footer */}
      <footer className="bg-surface border-t border-border-color py-6 mt-auto">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-text-muted">
            <p>© 2024 Stylence. AI-powered wardrobe curation.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-accent transition-colors">Privacy</a>
              <a href="#" className="hover:text-accent transition-colors">Terms</a>
              <a href="#" className="hover:text-accent transition-colors">Support</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Navigation Link Component
function NavLink({ to, children }) {
  const location = useLocation();
  const isActive = location.pathname === to;
  
  return (
    <Link 
      to={to}
      className={`
        relative text-sm tracking-wide transition-colors
        ${isActive 
          ? 'text-accent' 
          : 'text-text-secondary hover:text-accent'
        }
      `}
    >
      {children}
      {isActive && (
        <span className="absolute -bottom-4 left-0 right-0 h-0.5 bg-accent animate-scale-in" />
      )}
    </Link>
  );
}

// Mobile Navigation Link
function MobileNavLink({ to, children }) {
  const location = useLocation();
  const isActive = location.pathname === to;
  
  return (
    <Link 
      to={to}
      className={`
        px-3 py-2 text-sm transition-colors rounded
        ${isActive 
          ? 'text-accent bg-accent/5' 
          : 'text-text-secondary hover:text-accent hover:bg-accent/5'
        }
      `}
    >
      {children}
    </Link>
  );
}

// Home Page Component
function HomePage() {
  return (
    <div className="text-center max-w-3xl mx-auto py-24 animate-fade-in-up">
      <h1 className="font-serif text-5xl md:text-6xl font-normal text-text-primary mb-6">
        Welcome to Stylence
      </h1>
      <p className="text-lg md:text-xl text-text-secondary font-light leading-relaxed mb-8">
        AI-powered wardrobe curation and outfit recommendations tailored to your style
      </p>
      
      {/* Feature Cards */}
      <div className="grid md:grid-cols-3 gap-6 mt-16 mb-12">
        <FeatureCard 
          icon="🎨"
          title="Smart Analysis"
          description="AI identifies clothing attributes automatically"
        />
        <FeatureCard 
          icon="👔"
          title="Perfect Matches"
          description="Get outfit recommendations based on compatibility"
        />
        <FeatureCard 
          icon="📱"
          title="Easy Management"
          description="Organize your wardrobe with simple uploads"
        />
      </div>

      <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-center">
        <Link 
          to="/login" 
          className="px-8 py-3 border border-border-color hover:border-accent transition-all text-sm tracking-widest uppercase hover:shadow-lg"
        >
          Sign In
        </Link>
        <Link 
          to="/register" 
          className="px-8 py-3 bg-accent hover:bg-accent-dark text-background transition-all text-sm tracking-widest uppercase shadow-md hover:shadow-lg"
        >
          Get Started
        </Link>
      </div>
    </div>
  );
}

// Feature Card Component
function FeatureCard({ icon, title, description }) {
  return (
    <div className="p-6 bg-surface/50 border border-border-color rounded-lg hover:border-accent/50 transition-all duration-300 hover:shadow-lg group">
      <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">{icon}</div>
      <h3 className="font-serif text-lg text-text-primary mb-2">{title}</h3>
      <p className="text-sm text-text-secondary font-light">{description}</p>
    </div>
  );
}

// Main App with Providers
function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}

// Main App with Toast Provider
function AppWrapper() {
  return (
    <ToastProvider>
      <App />
    </ToastProvider>
  );
}

export default AppWrapper;