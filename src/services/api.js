import axios from 'axios';

const API_URL = 'http://127.0.0.1:5001/api';

// Custom error class for better error handling
export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

// Create axios instance
// FIX: No default Content-Type. Let Axios handle it.
const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 30000, // 30 seconds
});

// Request queue for retry logic (placeholder if needed in future)
const requestQueue = new Map();

// Exponential backoff retry logic
// FIX: This accepts a FUNCTION 'fn' that returns a Promise
const retryRequest = async (fn, retries = 3, delay = 1000) => {
  try {
    return await fn();
  } catch (error) {
    // 1. Stop retrying if it's a Client Error (400-499), except Rate Limit (429)
    if (error.response && error.response.status >= 400 && error.response.status < 500 && error.response.status !== 429) {
      throw error; // Throw immediately, let interceptor handle formatting
    }

    // 2. If retries exhausted, throw error
    if (retries === 0) {
      throw error;
    }

    console.log(`[API] Retry attempt ${4 - retries}/3 after ${delay}ms due to ${error.message}`);
    await new Promise(resolve => setTimeout(resolve, delay));
    return retryRequest(fn, retries - 1, delay * 2);
  }
};

// Auth token management
export const setAuthToken = (token) => {
  if (token) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    localStorage.setItem('token', token);
  } else {
    delete apiClient.defaults.headers.common['Authorization'];
    localStorage.removeItem('token');
  }
};

// Request Interceptor
apiClient.interceptors.request.use(
  (config) => {
    config.metadata = { requestId: Date.now() + Math.random(), startTime: Date.now() };
    
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    
    console.log(`[API] 📤 ${config.method.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor
apiClient.interceptors.response.use(
  (response) => {
    const duration = Date.now() - response.config.metadata.startTime;
    console.log(`[API] ✅ ${response.config.method.toUpperCase()} ${response.config.url} (${duration}ms)`);
    return response;
  },
  async (error) => {
    const duration = error.config?.metadata?.startTime 
      ? Date.now() - error.config.metadata.startTime 
      : 0;
    
    console.error(`[API] ❌ ${error.config?.method?.toUpperCase()} ${error.config?.url}`, {
      status: error.response?.status,
      duration: `${duration}ms`,
      message: error.message
    });

    // Handle Auth Errors
    if (error.response) {
      const { status } = error.response;
      if ((status === 401 || status === 422) && !error.config.url.includes('/auth/')) {
        console.log('[API] 🔐 Token invalid, clearing session');
        setAuthToken(null);
        window.dispatchEvent(new CustomEvent('auth:expired'));
      }
    }

    // Normalize Error Format for Frontend
    const message = error.response?.data?.error || error.response?.data?.message || error.message || 'Request failed';
    const status = error.response?.status || 0;
    const data = error.response?.data || {};

    throw new ApiError(message, status, data);
  }
);

// ============================================================================
// AUTHENTICATION API
// ============================================================================

export const registerUser = (userData) => {
  // FIX: Pass a function, not an object
  return retryRequest(() => apiClient.post('/auth/register', userData));
};

export const loginUser = (credentials) => {
  return retryRequest(() => apiClient.post('/auth/login', credentials));
};

export const getMe = () => {
  return retryRequest(() => apiClient.get('/auth/me'));
};

// ============================================================================
// WARDROBE API
// ============================================================================

export const uploadWardrobeItem = (file, onProgress) => {
  // ADD FILE VALIDATION
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (file.size > maxSize) {
    throw new ApiError('File too large. Maximum size is 10MB.', 400, {});
  }
  
  const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    throw new ApiError('Invalid file type. Only PNG, JPG, JPEG, and WEBP are allowed.', 400, {});
  }
  
  const formData = new FormData();
  formData.append('file', file);

  return apiClient.post('/wardrobe/upload', formData, {
    timeout: 120000,
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percentCompleted);
      }
    },
  });
};

export const getWardrobe = (params = {}) => {
  return retryRequest(() => apiClient.get('/wardrobe', { params }));
};

export const deleteWardrobeItem = (itemId) => {
  return retryRequest(() => apiClient.delete(`/wardrobe/${itemId}`));
};

// ============================================================================
// RECOMMENDATIONS API
// ============================================================================

export const getRecommendations = (data) => {
  return retryRequest(() => apiClient.post('/recommend', data));
};

// ============================================================================
// HEALTH CHECK
// ============================================================================

export const healthCheck = () => {
  return retryRequest(() => apiClient.get('/health', {
      baseURL: API_URL.replace('/api', '')
  }));
};

export default {
  registerUser,
  loginUser,
  getMe,
  uploadWardrobeItem,
  getWardrobe,
  deleteWardrobeItem,
  getRecommendations,
  healthCheck,
  setAuthToken,
};