import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import '../styles/Auth.css';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const { register, isLoggedIn, error: authError, clearError } = useAuth();
  
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // 显示认证错误
  const displayError = localError || authError;

  // 清除错误当输入改变时
  useEffect(() => {
    if (authError) clearError();
    setLocalError('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username, email, password, confirmPassword]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');

    if (!username || !email || !password || !confirmPassword) {
      setLocalError('请填写所有字段');
      return;
    }

    if (password !== confirmPassword) {
      setLocalError('两次输入的密码不一致');
      return;
    }

    if (password.length < 6) {
      setLocalError('密码长度至少 6 位');
      return;
    }

    setSubmitting(true);
    const success = await register(username, email, password);
    
    if (success) {
      navigate('/onboarding/platforms');
    }
    setSubmitting(false);
  };

  if (isLoggedIn) {
    navigate('/profile');
    return null;
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h2>注册</h2>
        <p className="auth-subtitle">创建您的账户，开始链上确权之旅</p>
        
        {displayError && <div className="auth-error">{displayError}</div>}
        
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="username">用户名</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="请输入用户名"
              required
            />
          </div>
          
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
              placeholder="请输入密码（至少 6 位）"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="confirmPassword">确认密码</label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="请再次输入密码"
              required
            />
          </div>
          
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? '注册中...' : '注册'}
          </button>
        </form>
        
        <div className="auth-footer">
          <p>已有账户？<a href="/login">立即登录</a></p>
        </div>
      </div>
    </div>
  );
};

export default Register;
