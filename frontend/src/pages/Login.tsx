import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import '../styles/Auth.css';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, isLoggedIn, logout, error: authError, clearError } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // 显示认证错误
  const displayError = localError || authError;

  // 清除错误当输入改变时
  useEffect(() => {
    if (authError) clearError();
    setLocalError('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email, password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');

    if (!email || !password) {
      setLocalError('请填写所有字段');
      return;
    }

    setSubmitting(true);
    const success = await login(email, password);
    
    if (success) {
      navigate('/profile');
    }
    setSubmitting(false);
  };

  if (isLoggedIn) {
    return (
      <div className="auth-page">
        <div className="auth-container">
          <h2>已登录</h2>
          <p className="auth-subtitle">您已经登录了账户</p>
          <div className="auth-actions">
            <button onClick={() => navigate('/profile')} className="btn-primary">
              前往个人主页
            </button>
            <button onClick={logout} className="btn-secondary">
              退出登录
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h2>登录</h2>
        <p className="auth-subtitle">欢迎回来！请登录您的账户</p>
        
        {displayError && <div className="auth-error">{displayError}</div>}
        
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">邮箱</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="请输入邮箱"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">密码</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入密码"
              required
            />
          </div>
          
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? '登录中...' : '登录'}
          </button>
        </form>
        
        <div className="auth-footer">
          <p>还没有账户？<a href="/register">立即注册</a></p>
        </div>
      </div>
    </div>
  );
};

export default Login;
