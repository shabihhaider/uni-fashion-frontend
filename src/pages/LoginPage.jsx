import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import AuthLayout from '../components/AuthLayout';
import { useToast } from '../components/Toast';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  
  // Real-time email validation
  const validateEmail = (email) => {
    if (!email) {
      setEmailError('');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setEmailError('Please enter a valid email address');
      return false;
    }
    setEmailError('');
    return true;
  };
  
  // Email change handler
  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);
    if (value) validateEmail(value);
  };
  
  // Password change handler
  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setPassword(value);
    if (value && value.length < 8) {
      setPasswordError('Password must be at least 8 characters');
    } else {
      setPasswordError('');
    }
  };

  const { login } = useAuth();
  const navigate = useNavigate();
  const { success, error: showErrorToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    
    // Validate before submission
    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }
    
    if (!password) {
      setError('Please enter your password');
      return;
    }
    
    setLoading(true);

    try {
      await login(email, password);
      success('Welcome back! Redirecting to your wardrobe...');
      
      // Small delay to show success message
      setTimeout(() => {
        navigate('/wardrobe');
      }, 800);
    } catch (err) {
      console.error("Login failed:", err);
      
      let errorMessage = 'Authentication failed. Please verify your credentials.';
      
      if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message === 'Network error. Please check your connection.') {
        errorMessage = 'Network error. Please check your internet connection.';
      } else if (!navigator.onLine) {
        errorMessage = 'You appear to be offline. Please check your connection.';
      }
      
      setError(errorMessage);
      showErrorToast(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout 
      title="Welcome Back" 
      subtitle="Enter your credentials to access your curated wardrobe"
    >
      <form className="space-y-8" onSubmit={handleSubmit}>
        
        {/* Error message - minimal and refined */}
        {error && (
          <div className="border-l border-red-400/30 bg-red-50/5 dark:bg-red-900/10 px-4 py-3 animate-fade-in">
            <p className="text-sm text-red-600 dark:text-red-400 font-light">
              {error}
            </p>
          </div>
        )}

        {/* Email field */}
        <div className="relative">
          <label 
            htmlFor="email" 
            className={`block text-xs tracking-[0.1em] uppercase mb-3 font-light transition-colors ${
              focusedField === 'email' ? 'text-accent' : 'text-text-muted'
            }`}
          >
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={handleEmailChange}
            onBlur={() => {
              setFocusedField(null);
              validateEmail(email);
            }}
            onFocus={() => setFocusedField('email')}
            className="w-full bg-transparent border-b border-border-color px-0 py-3 text-text-primary placeholder-text-muted/50 focus:border-accent focus:outline-none transition-colors font-light text-base"
            placeholder="your@email.com"
          />
          
        <div className={`h-px bg-accent transform origin-left transition-transform duration-300 ${
            focusedField === 'email' ? 'scale-x-100' : 'scale-x-0'
          }`} />
          {emailError && (
            <p className="text-xs text-red-500 mt-1 animate-fade-in">{emailError}</p>
          )}
        </div>

        {/* Password field */}
        <div className="relative">
          <label 
            htmlFor="password" 
            className={`block text-xs tracking-[0.1em] uppercase mb-3 font-light transition-colors ${
              focusedField === 'password' ? 'text-accent' : 'text-text-muted'
            }`}
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={handlePasswordChange}
            onFocus={() => setFocusedField('password')}
            onBlur={() => setFocusedField(null)}
            className="w-full bg-transparent border-b border-border-color px-0 py-3 text-text-primary placeholder-text-muted/50 focus:border-accent focus:outline-none transition-colors font-light text-base"
            placeholder="••••••••"
          />
          <div className={`h-px bg-accent transform origin-left transition-transform duration-300 ${
            focusedField === 'password' ? 'scale-x-100' : 'scale-x-0'
          }`} />
          {passwordError && (
            <p className="text-xs text-red-500 mt-1 animate-fade-in">{passwordError}</p>
          )}
        </div>

        {/* Submit button - minimal with hover interaction */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={loading || !email || !password || !!emailError || !!passwordError}
            className="group relative w-full py-4 text-sm tracking-[0.15em] uppercase font-light text-text-primary border border-border-color hover:border-accent transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
          >
            {/* Hover shimmer effect */}
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-accent/10 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000" />
            
            <span className="relative flex items-center justify-center gap-2">
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Authenticating
                </>
              ) : (
                <>
                  Sign In
                  <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </>
              )}
            </span>
          </button>
        </div>

        {/* Keyboard Hint */}
        <p className="text-xs text-center text-text-muted/60 mt-4">
          Press <kbd className="px-2 py-0.5 bg-accent/10 rounded text-accent">Enter</kbd> to sign in
        </p>
      </form>

      {/* Navigation link */}
      <div className="mt-10 pt-8 border-t border-border-color">
        <p className="text-center text-sm text-text-secondary font-light">
          New to Stylence?{' '}
          <Link 
            to="/register" 
            className="text-accent hover:text-accent-dark editorial-underline font-normal"
          >
            Create account
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}

export default LoginPage;