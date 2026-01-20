import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCredits } from '../contexts/CreditsContext';
import { getPlatform } from '../data/platforms';
import Avvvatars from 'avvvatars-react';
import Modal from '../components/Modal';
import PlatformIcon from '../components/PlatformIcon';
import userStorage from '../utils/userStorage';
import { reviewStorage } from '../utils/reviewStorage';
import '../styles/Profile.css';

interface UserSocialAccount {
  id: string;
  platformId: string;
  url: string;
  verified: boolean;
  createdAt: string;
}

interface UserLink {
  id: string;
  title: string;
  url: string;
  platformId?: string;
  createdAt: string;
  onChain: boolean;
  txHash?: string;
}

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { user, isLoggedIn, updateProfile } = useAuth();
  const { credits, deductCredits, refreshCredits } = useCredits();
  
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [accounts, setAccounts] = useState<UserSocialAccount[]>([]);
  const [claims, setClaims] = useState<UserLink[]>([]);
  const [showAddLink, setShowAddLink] = useState(false);
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [newLinkTitle, setNewLinkTitle] = useState('');
  const [newLinkPlatformId, setNewLinkPlatformId] = useState('');
  const [profileViews, setProfileViews] = useState(0);
  
  // 获取用户已添加的平台列表
  const userPlatforms = useMemo(() => {
    const platformIds = accounts.map(a => a.platformId);
    const uniquePlatformIds = [...new Set(platformIds)];
    return uniquePlatformIds
      .map(id => getPlatform(id))
      .filter(p => p !== undefined);
  }, [accounts]);
  
  // Modal 状态
  const [modalOpen, setModalOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState<{
    title: string;
    message: string;
    type: 'success' | 'error' | 'warning' | 'confirm';
    onConfirm?: () => void;
  }>({ title: '', message: '', type: 'success' });
  
  const showModal = (config: typeof modalConfig) => {
    setModalConfig(config);
    setModalOpen(true);
  };

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName);
      setBio(user.bio);

      // 加载用户特定的账号和链接
      const storedAccounts = userStorage.getAccounts(user.id);
      const storedClaims = userStorage.getClaims(user.id);
      
      setAccounts(storedAccounts);
      setClaims(storedClaims);
      
      // 加载访问次数（每次都重新读取最新值）
      const loadViews = () => {
        const views = userStorage.getProfileViews(user.id);
        setProfileViews(views);
      };
      loadViews();
      
      // 每5秒刷新一次访问次数（模拟实时更新）
      const interval = setInterval(loadViews, 5000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleSaveProfile = () => {
    updateProfile({ displayName, bio });
    setIsEditing(false);
  };

  const handleAddLink = () => {
    if (!newLinkUrl) return;

    const newClaim: UserLink = {
      id: 'clm_' + Date.now(),
      title: newLinkTitle || newLinkUrl,
      url: newLinkUrl,
      platformId: newLinkPlatformId,
      createdAt: new Date().toISOString(),
      onChain: false
    };

    const updatedClaims = [newClaim, ...claims];
    setClaims(updatedClaims);
    if (user?.id) {
      userStorage.setClaims(updatedClaims, user.id);
    }
    
    setNewLinkUrl('');
    setNewLinkTitle('');
    setNewLinkPlatformId('website');
    setShowAddLink(false);
  };

  const handleUploadToChain = async (claimId: string) => {
    // 检查积分是否足够
    if (credits < 1) {
      showModal({
        title: '积分不足',
        message: '上链需要消耗 1 积分，您当前积分不足。请通过审核他人链接赚取积分。',
        type: 'warning'
      });
      return;
    }

    // 确认上链
    showModal({
      title: '确认上链',
      message: `上链将消耗 1 积分，当前积分：${credits}。确定要上链吗？`,
      type: 'confirm',
      onConfirm: () => {
        // 扣除积分
        const success = deductCredits(1);
        if (!success) {
          showModal({
            title: '积分不足',
            message: '积分扣除失败，请重试',
            type: 'error'
          });
          return;
        }

        // 找到要上链的链接
        const claimToUpload = claims.find(c => c.id === claimId);
        
        // 上链并添加到审核队列
        const updatedClaims = claims.map(c => {
          if (c.id === claimId) {
            return { ...c, onChain: true, txHash: '0x' + Math.random().toString(16).substr(2, 64) };
          }
          return c;
        });
        setClaims(updatedClaims);
        if (user?.id) {
          userStorage.setClaims(updatedClaims, user.id);
          
          // 添加到审核队列
          if (claimToUpload) {
            reviewStorage.addToReviewQueue({
              claimId: claimId,
              userId: user.id,
              userDisplayName: user.displayName || user.username,
              url: claimToUpload.url,
              title: claimToUpload.title,
              platformId: claimToUpload.platformId,
              createdAt: new Date().toISOString()
            });
          }
        }
        
        refreshCredits();
        showModal({
          title: '上链成功',
          message: '链接已成功上链！已提交至审核广场等待社区审核。',
          type: 'success'
        });
      }
    });
  };

  const handleDeleteLink = (claimId: string) => {
    showModal({
      title: '确认删除',
      message: '确定要删除这个链接吗？',
      type: 'confirm',
      onConfirm: () => {
        const updatedClaims = claims.filter(c => c.id !== claimId);
        setClaims(updatedClaims);
        if (user?.id) {
          userStorage.setClaims(updatedClaims, user.id);
        }
      }
    });
  };

  if (!isLoggedIn) {
    return (
      <div className="profile-page not-logged-in">
        <div className="profile-container">
          <h2>请先登录</h2>
          <p>登录后可以查看和编辑您的个人主页</p>
          <div className="auth-buttons">
            <button onClick={() => navigate('/login')} className="btn-primary">登录</button>
            <button onClick={() => navigate('/register')} className="btn-secondary">注册</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-container">
        {/* 头像和基本信息 */}
        <div className="profile-header">
          <div className="avatar-wrapper">
            {/* eslint-disable-next-line react/style-prop-object */}
            <Avvvatars 
              value={user?.email || user?.username || 'user'}
              displayValue={user?.displayName?.slice(0, 2).toUpperCase() || user?.username?.slice(0, 2).toUpperCase()}
              style="shape"
              size={96}
              border={true}
              borderSize={3}
              borderColor="#667eea"
            />
          </div>
          
          {isEditing ? (
            <div className="edit-form">
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="显示名称"
                className="edit-input"
              />
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="个人简介"
                className="edit-textarea"
                rows={3}
              />
              <div className="edit-actions">
                <button onClick={handleSaveProfile} className="btn-save">保存</button>
                <button onClick={() => setIsEditing(false)} className="btn-cancel">取消</button>
              </div>
            </div>
          ) : (
            <div className="profile-info">
              <h2 className="display-name">{user?.displayName || user?.username}</h2>
              <p className="username">@{user?.username}</p>
              <p className="bio">{user?.bio || '暂无简介'}</p>
              <button onClick={() => setIsEditing(true)} className="btn-edit">
                编辑资料
              </button>
            </div>
          )}
        </div>

        {/* 分享和积分 */}
        <div className="profile-actions-bar">
          <button 
            className="btn-share"
            onClick={() => {
              // 获取当前访问次数
              const currentViews = userStorage.getProfileViews(user?.id);
              
              // 创建分享数据（包含用户公开信息和访问次数）
              const shareData = {
                id: user?.id,
                displayName: user?.displayName || user?.username,
                username: user?.username,
                bio: user?.bio || '',
                views: currentViews, // 包含当前访问次数
                accounts: accounts.map(a => ({
                  platformId: a.platformId,
                  url: a.url,
                  verified: a.verified
                })),
                links: claims.map(l => ({
                  title: l.title,
                  url: l.url,
                  platformId: l.platformId,
                  onChain: l.onChain
                }))
              };
              
              // 将数据编码到 URL 中
              const encodedData = btoa(encodeURIComponent(JSON.stringify(shareData)));
              const shareUrl = `${window.location.origin}/u/${user?.id}?d=${encodedData}`;
              
              navigator.clipboard.writeText(shareUrl).then(() => {
                showModal({
                  title: '链接已复制',
                  message: '您的主页链接已复制到剪贴板，可以分享给任何人！',
                  type: 'success'
                });
              }).catch(() => {
                showModal({
                  title: '分享链接',
                  message: shareUrl,
                  type: 'success'
                });
              });
            }}
          >
            🔗 分享主页
          </button>
          <div className="profile-views-badge">
            <span className="views-icon">👁️</span>
            <span className="views-value">{profileViews}</span>
            <span className="views-label">访问</span>
          </div>
          <div className="credits-badge">
            <span className="credits-icon">💎</span>
            <span className="credits-value">{credits}</span>
            <span className="credits-label">积分</span>
          </div>
        </div>

        {/* 社交账号 */}
        <div className="social-icons">
          {accounts.map(account => {
            const platform = getPlatform(account.platformId);
            return (
              <a 
                key={account.id}
                href={account.url}
                target="_blank"
                rel="noopener noreferrer"
                className="social-icon"
                title={platform?.nameCn || account.platformId}
                style={{ backgroundColor: platform?.color + '20' }}
              >
                <PlatformIcon platformId={account.platformId} size={20} />
              </a>
            );
          })}
          <button 
            onClick={() => navigate('/onboarding/platforms')} 
            className="social-icon add-icon"
            title="添加社交账号"
          >
            +
          </button>
        </div>

        {/* 链接列表 */}
        <div className="links-section">
          <div className="section-header">
            <h3>我的链接</h3>
            <button onClick={() => {
              setShowAddLink(true);
              // 默认选中第一个平台
              if (userPlatforms.length > 0 && !newLinkPlatformId) {
                setNewLinkPlatformId(userPlatforms[0]!.id);
              }
            }} className="btn-add">
              + 添加链接
            </button>
          </div>

          {showAddLink && (
            <div className="add-link-form">
              {/* 平台选择 */}
              {userPlatforms.length > 0 ? (
                <div className="platform-selector">
                  <label>选择平台</label>
                  <div className="platform-grid">
                    {userPlatforms.map(platform => (
                      <div
                        key={platform!.id}
                        className={`platform-option ${newLinkPlatformId === platform!.id ? 'selected' : ''}`}
                        onClick={() => setNewLinkPlatformId(platform!.id)}
                      >
                        <PlatformIcon platformId={platform!.id} size={24} />
                        <span className="platform-name">{platform!.nameCn}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="no-platforms-notice">
                  <p>您还没有添加社交平台</p>
                  <button 
                    type="button"
                    onClick={() => navigate('/onboarding/platforms')}
                    className="btn-add-platforms"
                  >
                    + 先添加社交平台
                  </button>
                </div>
              )}
              
              <input
                type="text"
                value={newLinkTitle}
                onChange={(e) => setNewLinkTitle(e.target.value)}
                placeholder="链接标题（可选）"
                className="link-title-input"
              />
              <input
                type="url"
                value={newLinkUrl}
                onChange={(e) => setNewLinkUrl(e.target.value)}
                placeholder="输入链接 URL"
                className="link-url-input"
              />
              <div className="add-link-actions">
                <button onClick={handleAddLink} className="btn-confirm">添加</button>
                <button onClick={() => setShowAddLink(false)} className="btn-cancel">取消</button>
              </div>
            </div>
          )}

          <div className="links-list">
            {claims.length === 0 ? (
              <p className="no-links">暂无链接。点击上方按钮添加您的第一个链接。</p>
            ) : (
              claims.map(claim => {
                const platform = claim.platformId ? getPlatform(claim.platformId) : null;
                return (
                  <div key={claim.id} className="link-card">
                    <div className="link-icon">
                      <PlatformIcon platformId={claim.platformId || 'website'} size={28} />
                    </div>
                    <div className="link-info">
                      <span className="link-title">{claim.title || claim.url}</span>
                      <span className="link-meta">
                        {platform?.nameCn && <span className="link-platform">{platform.nameCn}</span>}
                        <span className="link-url">{claim.url}</span>
                      </span>
                      {claim.onChain && (
                        <span className="chain-badge">已上链</span>
                      )}
                    </div>
                    <div className="link-actions">
                    {!claim.onChain && (
                      <button 
                        onClick={() => handleUploadToChain(claim.id)}
                        className="btn-chain"
                        title="上链确权"
                      >
                        上链
                      </button>
                    )}
                    <button 
                      onClick={() => handleDeleteLink(claim.id)}
                      className="btn-delete"
                      title="删除"
                    >
                        删除
                    </button>
                  </div>
                </div>
                );
              })
            )}
          </div>
        </div>
      </div>
      
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
        onConfirm={modalConfig.onConfirm}
      />
    </div>
  );
};

export default Profile;
