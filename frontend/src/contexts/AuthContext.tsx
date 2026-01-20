import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import apiClient from '../utils/api';

interface User {
  id: string;
  username: string;
  displayName: string;
  email: string;
  bio: string;
  avatar: string;
  themeId: string;
  credits: number;
  profileViews: number;
  onboardingComplete: boolean;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  isLoggedIn: boolean;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (username: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// API 响应类型
interface AuthResponse {
  token: string;
  user: {
    id: string;
    username: string;
    display_name: string;
    email: string;
    bio: string;
    avatar_url: string;
    theme_id: string;
    credits: number;
    profile_views: number;
    onboarding_complete: boolean;
    created_at: string;
  };
}

// 转换后端用户数据为前端格式
const transformUser = (apiUser: AuthResponse['user']): User => ({
  id: apiUser.id,
  username: apiUser.username,
  displayName: apiUser.display_name || apiUser.username,
  email: apiUser.email,
  bio: apiUser.bio || '',
  avatar: apiUser.avatar_url || '',
  themeId: apiUser.theme_id || 'minimal',
  credits: apiUser.credits || 0,
  profileViews: apiUser.profile_views || 0,
  onboardingComplete: apiUser.onboarding_complete || false,
  createdAt: apiUser.created_at
});

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 初始化时检查登录状态
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      
      if (token && storedUser) {
        try {
          // 验证 token 是否有效
          const response = await apiClient.get('/api/v1/auth/me');
          const userData = transformUser(response.data.user);
          setUser(userData);
          setIsLoggedIn(true);
          localStorage.setItem('user', JSON.stringify(userData));
        } catch (err) {
          // token 无效，清除本地存储
          console.error('Token validation failed:', err);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
      setLoading(false);
    };
    
    checkAuth();
  }, []);

  const clearError = () => setError(null);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setError(null);
      setLoading(true);
      
      const response = await apiClient.post<AuthResponse>('/api/v1/auth/login', {
        email,
        password
      });
      
      const { token, user: apiUser } = response.data;
      const userData = transformUser(apiUser);
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      
      setUser(userData);
      setIsLoggedIn(true);
      setLoading(false);
      
      return true;
    } catch (err: any) {
      console.error('Login error:', err);
      const message = err.response?.data?.error || '登录失败，请检查邮箱和密码';
      setError(message);
      setLoading(false);
      return false;
    }
  };

  const register = async (username: string, email: string, password: string): Promise<boolean> => {
    try {
      setError(null);
      setLoading(true);
      
      const response = await apiClient.post<AuthResponse>('/api/v1/auth/register', {
        username,
        email,
        password,
        display_name: username
      });
      
      const { token, user: apiUser } = response.data;
      const userData = transformUser(apiUser);
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      
      setUser(userData);
      setIsLoggedIn(true);
      setLoading(false);
      
      return true;
    } catch (err: any) {
      console.error('Register error:', err);
      const message = err.response?.data?.error || '注册失败，请稍后重试';
      setError(message);
      setLoading(false);
      return false;
    }
  };

  const logout = async () => {
    try {
      // 调用后端登出接口
      await apiClient.post('/api/v1/auth/logout');
    } catch (err) {
      console.error('Logout error:', err);
    }
    
    // 无论后端是否成功，都清除本地状态
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setIsLoggedIn(false);
  };

  const updateProfile = (updates: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isLoggedIn, 
      loading, 
      error, 
      login, 
      register, 
      logout, 
      updateProfile,
      clearError 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
