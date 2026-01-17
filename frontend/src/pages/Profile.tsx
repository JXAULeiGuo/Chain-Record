import React from 'react';

const Profile: React.FC = () => {
  return (
    <div className="profile">
      <h2>My Profile</h2>
      <div className="profile-card">
        <div className="profile-header">
          <img src="https://via.placeholder.com/150" alt="Avatar" className="avatar" />
          <div className="profile-info">
            <h3>Display Name</h3>
            <p>@username</p>
            <p className="bio">Your bio goes here</p>
          </div>
        </div>

        <section className="social-accounts">
          <h3>Linked Accounts</h3>
          <div className="accounts-list">
            <p>No linked accounts. <a href="#link-account">Link an account</a></p>
          </div>
        </section>

        <section className="claims">
          <h3>Your Claims</h3>
          <div className="claims-list">
            <p>No claims yet. <a href="/claim/create">Create your first claim</a></p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Profile;
