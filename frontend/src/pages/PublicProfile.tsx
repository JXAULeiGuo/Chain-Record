import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import Avvvatars from 'avvvatars-react';
import PlatformIcon from '../components/PlatformIcon';
import { getPlatform } from '../data/platforms';
import userStorage from '../utils/userStorage';
import '../styles/PublicProfile.css';

interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  email?: string;
  bio: string;
}

interface UserSocialAccount {
  id?: string;
  platformId: string;
  url: string;
  verified: boolean;
}

interface UserLink {
  id?: string;
  title: string;
  url: string;
  platformId?: string;
  onChain: boolean;
}

const PublicProfile: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const [searchParams] = useSearchParams();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [accounts, setAccounts] = useState<UserSocialAccount[]>([]);
  const [links, setLinks] = useState<UserLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [viewCount, setViewCount] = useState(0);

  const loadUserData = useCallback((uid: string) => {
    setLoading(true);
    setNotFound(false);
    
    // 首先尝试从 URL 参数中获取数据（跨浏览器分享）
    const encodedData = searchParams.get('d');
    let currentViews = 0;
    
    if (encodedData) {
      try {
        const jsonStr = decodeURIComponent(atob(encodedData));
        const shareData = JSON.parse(jsonStr);
        
        if (shareData.id === uid) {
          // 从分享数据中获取访问次数
          currentViews = shareData.views || 0;
          
          // 检查是否是新访问（使用 sessionStorage 防止刷新重复计数）
          const visitKey = `visited_${uid}`;
          const hasVisited = sessionStorage.getItem(visitKey);
          
          if (!hasVisited) {
            // 第一次访问，增加计数
            currentViews += 1;
            sessionStorage.setItem(visitKey, 'true');
            // 更新本地存储（供原用户查看）
            userStorage.setProfileViews(currentViews, uid);
          }
          
          setViewCount(currentViews);
          setProfile({
            id: shareData.id,
            username: shareData.username,
            displayName: shareData.displayName,
            bio: shareData.bio || ''
          });
          setAccounts(shareData.accounts || []);
          setLinks(shareData.links || []);
          setLoading(false);
          return;
        }
      } catch (e) {
        console.error('Failed to parse share data:', e);
      }
    }
    
    // 如果 URL 参数无效，尝试从 localStorage 获取
    let storedProfile = localStorage.getItem(`${uid}_profile`);
    
    // 如果直接找不到，遍历查找
    if (!storedProfile) {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.endsWith('_profile')) {
          const profileData = localStorage.getItem(key);
          if (profileData) {
            try {
              const parsed = JSON.parse(profileData);
              if (parsed.id === uid) {
                storedProfile = profileData;
                break;
              }
            } catch {
              continue;
            }
          }
        }
      }
    }
    
    if (storedProfile) {
      try {
        const parsedProfile = JSON.parse(storedProfile);
        setProfile(parsedProfile);
        // 加载用户账号和链接
        const userAccounts = userStorage.getAccounts(uid);
        const userClaims = userStorage.getClaims(uid);
        setAccounts(userAccounts);
        setLinks(userClaims);
        
        // 同浏览器访问，从localStorage获取访问次数
        const localViews = userStorage.getProfileViews(uid);
        setViewCount(localViews);
        
        setLoading(false);
        return;
      } catch {
        // 继续到 notFound
      }
    }
    
    setNotFound(true);
    setLoading(false);
  }, [searchParams]);

  useEffect(() => {
    if (userId) {
      loadUserData(userId);
    }
  }, [userId, loadUserData]);

  if (loading) {
    return (
      <div className="public-profile-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>加载中...</p>
        </div>
      </div>
    );
  }

  if (notFound || !profile) {
    return (
      <div className="public-profile-page">
        <div className="not-found-container">
          <h2>😢 用户不存在</h2>
          <p>该用户主页不存在或链接已失效</p>
          <Link to="/" className="back-home-btn">返回首页</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="public-profile-page">
      <div className="public-profile-container">
        {/* 头部信息 */}
        <div className="public-profile-header">
          <div className="public-avatar">
            {/* eslint-disable-next-line react/style-prop-object */}
            <Avvvatars 
              value={profile.email || profile.username}
              displayValue={profile.displayName?.slice(0, 2).toUpperCase()}
              style="shape"
              size={100}
              border={true}
              borderSize={3}
              borderColor="#667eea"
            />
          </div>
          <h1 className="public-display-name">{profile.displayName}</h1>
          {profile.bio && <p className="public-bio">{profile.bio}</p>}
          
          <div className="verified-badge">
            <span className="badge-icon">🔗</span>
            <span>Chain Record 认证主页</span>
          </div>
          
          {/* 访问次数 */}
          <div className="view-count-badge">
            <span className="view-icon">👁️</span>
            <span className="view-number">{viewCount}</span>
            <span className="view-label">次访问</span>
          </div>
        </div>

        {/* 社交账号 */}
        {accounts.length > 0 && (
          <div className="public-section">
            <h3 className="section-title">社交平台</h3>
            <div className="public-accounts-grid">
              {accounts.map(account => {
                const platform = getPlatform(account.platformId);
                return (
                  <a 
                    key={account.id}
                    href={account.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="public-account-card"
                    style={{ borderColor: platform?.color || '#667eea' }}
                  >
                    <div className="account-icon" style={{ backgroundColor: (platform?.color || '#667eea') + '15' }}>
                      <PlatformIcon platformId={account.platformId} size={24} />
                    </div>
                    <span className="account-name">{platform?.nameCn || account.platformId}</span>
                    {account.verified && <span className="verified-icon">✓</span>}
                  </a>
                );
              })}
            </div>
          </div>
        )}

        {/* 链接列表 */}
        {links.length > 0 && (
          <div className="public-section">
            <h3 className="section-title">我的链接</h3>
            <div className="public-links-list">
              {links.map(link => {
                const platform = link.platformId ? getPlatform(link.platformId) : null;
                return (
                  <a 
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="public-link-card"
                  >
                    <div className="link-icon">
                      {platform ? (
                        <PlatformIcon platformId={platform.id} size={20} />
                      ) : (
                        <span>🔗</span>
                      )}
                    </div>
                    <div className="link-content">
                      <span className="link-title">{link.title}</span>
                      <span className="link-url">{link.url}</span>
                    </div>
                    {link.onChain && (
                      <div className="onchain-badge" title="已上链">
                        <span>⛓️</span>
                      </div>
                    )}
                  </a>
                );
              })}
            </div>
          </div>
        )}

        {/* 页脚 */}
        <div className="public-footer">
          <p>由 <strong>Chain Record</strong> 提供链上认证服务</p>
        </div>
      </div>
    </div>
  );
};

export default PublicProfile;
