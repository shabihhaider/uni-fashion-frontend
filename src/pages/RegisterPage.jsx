import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import AuthLayout from '../components/AuthLayout';
import { useToast } from '../components/Toast';

function RegisterPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  // Validation state
  const [usernameError, setUsernameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0); // 0-4 scale
  
  // Username validation
  const validateUsername = (username) => {
    if (!username) {
      setUsernameError('');
      return false;
    }
    if (username.length < 3) {
      setUsernameError('Username must be at least 3 characters');
      return false;
    }
    if (username.length > 80) {
      setUsernameError('Username must be less than 80 characters');
      return false;
    }
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setUsernameError('Username can only contain letters, numbers, and underscores');
      return false;
    }
    setUsernameError('');
    return true;
  };
  
  // Email validation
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
  
  // Password strength calculation
  const calculatePasswordStrength = (pwd) => {
    let strength = 0;
    if (pwd.length >= 8) strength++;
    if (pwd.length >= 12) strength++;
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) strength++;
    if (/\d/.test(pwd)) strength++;
    if (/[^a-zA-Z0-9]/.test(pwd)) strength++;
    return Math.min(strength, 4);
  };
  
  // Password validation
  const validatePassword = (pwd) => {
    if (!pwd) {
      setPasswordError('');
      setPasswordStrength(0);
      return false;
    }
    
    const strength = calculatePasswordStrength(pwd);
    setPasswordStrength(strength);
    
    if (pwd.length < 8) {
      setPasswordError('Password must be at least 8 characters');
      return false;
    }
    if (!/\d/.test(pwd)) {
      setPasswordError('Password must contain at least one number');
      return false;
    }
    if (!/[a-zA-Z]/.test(pwd)) {
      setPasswordError('Password must contain at least one letter');
      return false;
    }
    
    setPasswordError('');
    return true;
  };
  
  // Change handlers
  const handleUsernameChange = (e) => {
    const value = e.target.value;
    setUsername(value);
    if (value) validateUsername(value);
  };
  
  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);
    if (value) validateEmail(value);
  };
  
  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setPassword(value);
    validatePassword(value);
  };
  
  const { success, error: showErrorToast } = useToast();

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    
    // Validate all fields before submission
    const usernameValid = validateUsername(username);
    const emailValid = validateEmail(email);
    const passwordValid = validatePassword(password);
    
    if (!usernameValid || !emailValid || !passwordValid) {
      setError('Please fix the errors above before submitting');
      return;
    }
    
    setLoading(true);

    try {
      await register(username, email, password);
      success('Account created successfully! Redirecting...');
      
      setTimeout(() => {
        navigate('/wardrobe');
      }, 800);
    } catch (err) {
      console.error("Registration failed:", err);

      let errorMessage = 'Registration failed. Please review your information.';
      
      if (err.response?.data) {
        const data = err.response.data;
        
        if (data.messages) {
          errorMessage = Object.values(data.messages)
            .map(msgArray => Array.isArray(msgArray) ? msgArray.join(' ') : msgArray)
            .join(' • ');
        } else if (data.error) {
          errorMessage = data.error;
        } else if (data.message) {
          errorMessage = data.message;
        }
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
      title="Begin Your Journey" 
      subtitle="Create an account to unlock AI-powered wardrobe curation"
    >
      <form className="space-y-8" onSubmit={handleSubmit}>
        
        {/* Error message */}
        {error && (
          <div className="border-l border-red-400/30 bg-red-50/5 dark:bg-red-900/10 px-4 py-3 animate-fade-in">
            <p className="text-sm text-red-600 dark:text-red-400 font-light">
              {error}
            </p>
          </div>
        )}

        {/* Username field */}
        <div className="relative">
          <label 
            htmlFor="username" 
            className={`block text-xs tracking-[0.1em] uppercase mb-3 font-light transition-colors ${
              focusedField === 'username' ? 'text-accent' : 'text-text-muted'
            }`}
          >
            Username
          </label>
          <input
            id="username"
            name="username"
            type="text"
            required
            value={username}
            onChange={handleUsernameChange}
            onBlur={() => {
              setFocusedField(null);
              validateUsername(username);
            }}
            onFocus={() => setFocusedField('username')}
            className="w-full bg-transparent border-b border-border-color px-0 py-3 text-text-primary placeholder-text-muted/50 focus:border-accent focus:outline-none transition-colors font-light text-base"
            placeholder="your_username"
          />
          <div className={`h-px bg-accent transform origin-left transition-transform duration-300 ${
            focusedField === 'username' ? 'scale-x-100' : 'scale-x-0'
          }`} />
          {usernameError && (
            <p className="text-xs text-red-500 mt-1 animate-fade-in">{usernameError}</p>
          )}
        </div>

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
            autoComplete="new-password"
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
          
          {/* Password Strength Meter */}
          {password && (
            <div className="mt-3 animate-fade-in">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-text-muted">Password strength</span>
                <span className={`text-xs font-medium ${
                  passwordStrength === 0 ? 'text-red-500' :
                  passwordStrength === 1 ? 'text-orange-500' :
                  passwordStrength === 2 ? 'text-yellow-500' :
                  passwordStrength === 3 ? 'text-blue-500' :
                  'text-green-500'
                }`}>
                  {passwordStrength === 0 ? 'Very Weak' :
                   passwordStrength === 1 ? 'Weak' :
                   passwordStrength === 2 ? 'Fair' :
                   passwordStrength === 3 ? 'Good' :
                   'Strong'}
                </span>
              </div>
              <div className="flex gap-1">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                      i < passwordStrength
                        ? passwordStrength === 1 ? 'bg-orange-500' :
                          passwordStrength === 2 ? 'bg-yellow-500' :
                          passwordStrength === 3 ? 'bg-blue-500' :
                          'bg-green-500'
                        : 'bg-neutral-light/20'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
          
          {passwordError && (
            <p className="text-xs text-red-500 mt-2 animate-fade-in">{passwordError}</p>
          )}
          
          {!passwordError && password && (
            <p className="mt-2 text-xs text-text-muted/70 font-light">
              {passwordStrength < 3 
                ? 'Try adding uppercase, numbers, and special characters'
                : 'Great password! Your account will be secure.'
              }
            </p>
          )}
        </div>

        {/* Submit button */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={
              loading || 
              !username || !email || !password ||
              !!usernameError || !!emailError || !!passwordError ||
              passwordStrength < 1
            }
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
                  Creating Account
                </>
              ) : (
                <>
                  Create Account
                  <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </>
              )}
            </span>
          </button>
        </div>

        {/* Terms Checkbox */}
        <label className="flex items-start gap-3 text-xs text-text-muted/60 font-light leading-relaxed cursor-pointer group">
          <input 
            type="checkbox" 
            required
            className="mt-0.5 w-4 h-4 rounded border-border-color text-accent focus:ring-accent focus:ring-offset-0 cursor-pointer"
          />
          <span className="group-hover:text-text-muted transition-colors">
            I agree to the <a href="#" className="text-accent hover:text-accent-dark underline">terms of service</a> and <a href="#" className="text-accent hover:text-accent-dark underline">privacy policy</a>
          </span>
        </label>
      </form>

      {/* Navigation link */}
      <div className="mt-10 pt-8 border-t border-border-color">
        <p className="text-center text-sm text-text-secondary font-light">
          Already have an account?{' '}
          <Link 
            to="/login" 
            className="text-accent hover:text-accent-dark editorial-underline font-normal"
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}

export default RegisterPage;