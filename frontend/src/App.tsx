import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { CreditsProvider } from './contexts/CreditsContext';
import Navbar from './components/Navbar';
import LoadingSpinner from './components/LoadingSpinner';
import './styles/App.css';

// 使用 React.lazy 进行代码分割，按需加载页面
const Dashboard = lazy(() => import('./pages/Dashboard'));
const CreateClaim = lazy(() => import('./pages/CreateClaim'));
const ReviewPlaza = lazy(() => import('./pages/ReviewPlaza'));
const Profile = lazy(() => import('./pages/Profile'));
const PublicProfile = lazy(() => import('./pages/PublicProfile'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const SelectPlatforms = lazy(() => import('./pages/onboarding/SelectPlatforms'));
const AddLinks = lazy(() => import('./pages/onboarding/AddLinks'));

// 页面加载中的占位组件
const PageLoader = () => (
  <div style={{ 
    display: 'flex', 
    justifyContent: 'center', 
    alignItems: 'center', 
    height: '60vh' 
  }}>
    <LoadingSpinner />
  </div>
);

const App: React.FC = () => {
  return (
    <AuthProvider>
      <CreditsProvider>
        <Router>
          <div className="app">
            <Navbar />
            <main className="main-content">
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/create" element={<CreateClaim />} />
                  <Route path="/claim/create" element={<CreateClaim />} />
                  <Route path="/verify" element={<ReviewPlaza />} />
                  <Route path="/review" element={<ReviewPlaza />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/u/:userId" element={<PublicProfile />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/onboarding/platforms" element={<SelectPlatforms />} />
                  <Route path="/onboarding/links" element={<AddLinks />} />
                </Routes>
              </Suspense>
            </main>
          </div>
        </Router>
      </CreditsProvider>
    </AuthProvider>
  );
};

export default App;
