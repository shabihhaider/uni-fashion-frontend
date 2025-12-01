import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api'; // We'll use this later

// 1. Create the Context
const AuthContext = createContext();

// 2. Create the Provider (the component that holds the state)
function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [isAuthenticated, setIsAuthenticated] = useState(!!token);
  const [loading, setLoading] = useState(true); // To check token on initial load

  // On initial load, verify the token
  useEffect(() => {
    let isMounted = true;
    
    const verifyToken = async () => {
      const storedToken = localStorage.getItem('token');
      
      if (storedToken) {
        try {
          // Call /api/auth/me to see if token is valid
          const response = await api.getMe();
          
          if (isMounted) {
            setUser(response.data);
            setToken(storedToken);
            setIsAuthenticated(true);
          }
        } catch (error) {
          console.error("[AUTH] Token verification failed:", error);
          // FIX: If 401 (Unauthorized) or 404 (User Not Found in new DB), force logout
          if (error.status === 401 || error.status === 404) {
              console.log("[AUTH] Invalid token or user not found. Logging out.");
              localStorage.removeItem('token');
              setToken(null);
              setUser(null);
              setIsAuthenticated(false);
          }
        }
      }
      
      if (isMounted) {
        setLoading(false);
      }
    };

    verifyToken();

    return () => {
      isMounted = false;
    };
  }, []);

  // --- Login / Logout Functions ---

  const login = async (email, password) => {
    const response = await api.loginUser({ email, password });
    const { access_token, user } = response.data;

    console.log('[AUTH] Login successful, token:', access_token.substring(0, 20) + '...');
    console.log('[AUTH] User:', user);

    // Store token FIRST
    localStorage.setItem('token', access_token);
    
    // Then update state
    setToken(access_token);
    setUser(user);
    setIsAuthenticated(true);
  };

  const register = async (username, email, password) => {
    const response = await api.registerUser({ username, email, password });
    
    // CHANGE 'token' to 'access_token' to match your backend
    const { access_token, user } = response.data; 

    setToken(access_token); // <-- Use access_token
    setUser(user || null);
    setIsAuthenticated(true);
    localStorage.setItem('token', access_token); // <-- Use access_token
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('token');
  };

  // 3. The value to pass to all children
  const value = {
    user,
    token,
    isAuthenticated,
    loading,
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export { AuthContext, AuthProvider };