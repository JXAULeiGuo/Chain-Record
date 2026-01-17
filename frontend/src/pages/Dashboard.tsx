import React from 'react';

const Dashboard: React.FC = () => {
  return (
    <div className="dashboard">
      <h2>Dashboard</h2>
      <div className="stats">
        <div className="stat-card">
          <h3>Total Claims</h3>
          <p className="stat-value">0</p>
        </div>
        <div className="stat-card">
          <h3>Verified Accounts</h3>
          <p className="stat-value">0</p>
        </div>
        <div className="stat-card">
          <h3>Last Claim</h3>
          <p className="stat-value">-</p>
        </div>
      </div>

      <section className="recent-claims">
        <h3>Recent Claims</h3>
        <p>No claims yet. <a href="/claim/create">Create your first claim</a></p>
      </section>
    </div>
  );
};

export default Dashboard;
