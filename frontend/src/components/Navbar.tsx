import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar: React.FC = memo(() => {
  const { isLoggedIn, user, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <Link to="/">LinkChain</Link>
        </div>
        <ul className="navbar-menu">
          <li><Link to="/">首页</Link></li>
          <li><Link to="/profile">我的主页</Link></li>
          <li><Link to="/claim/create">添加链接</Link></li>
          <li><Link to="/review">审核广场</Link></li>
          {isLoggedIn ? (
            <>
              <li><span className="nav-username">{user?.displayName || user?.username}</span></li>
              <li><button className="nav-logout-btn" onClick={logout}>退出</button></li>
            </>
          ) : (
            <li><Link to="/login">登录</Link></li>
          )}
        </ul>
      </div>
    </nav>
  );
});

Navbar.displayName = 'Navbar';

export default Navbar;
