import React from 'react';

const Navbar: React.FC = () => {
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <a href="/">LinkChain</a>
        </div>
        <ul className="navbar-menu">
          <li><a href="/">Dashboard</a></li>
          <li><a href="/profile">Profile</a></li>
          <li><a href="/claim/create">Create Claim</a></li>
          <li><a href="/verify">Verify</a></li>
          <li><a href="#login" className="btn-login">Login</a></li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
