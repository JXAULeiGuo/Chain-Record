import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPlatform } from '../../data/platforms';
import { useAuth } from '../../contexts/AuthContext';
import userStorage from '../../utils/userStorage';
import '../../styles/Onboarding.css';

interface LinkInput {
  platformId: string;
  url: string;
}

const AddLinks: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [links, setLinks] = useState<LinkInput[]>([]);
  const [additionalLinks, setAdditionalLinks] = useState<{ title: string; url: string }[]>([
    { title: '', url: '' },
    { title: '', url: '' }
  ]);

  useEffect(() => {
    if (user?.id) {
      const stored = userStorage.getItem<string[]>('selectedPlatforms', user.id);
      if (stored) {
        setLinks(stored.map((id: string) => ({ platformId: id, url: '' })));
      }
    }
  }, [user?.id]);

  const updateLink = (index: number, url: string) => {
    const newLinks = [...links];
    newLinks[index].url = url;
    setLinks(newLinks);
  };

  const updateAdditionalLink = (index: number, field: 'title' | 'url', value: string) => {
    const newLinks = [...additionalLinks];
    newLinks[index][field] = value;
    setAdditionalLinks(newLinks);
  };

  const addMoreLink = () => {
    setAdditionalLinks([...additionalLinks, { title: '', url: '' }]);
  };

  const handleContinue = () => {
    if (!user?.id) return;
    
    // 保存社交账号
    const accounts = links
      .filter(l => l.url)
      .map(l => ({
        id: 'acc_' + Date.now() + '_' + l.platformId,
        platformId: l.platformId,
        url: l.url,
        verified: false,
        createdAt: new Date().toISOString()
      }));
    userStorage.setAccounts(accounts, user.id);

    // 保存额外链接作为 claims
    const claims = additionalLinks
      .filter(l => l.url)
      .map(l => ({
        id: 'clm_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        url: l.url,
        title: l.title || l.url,
        urlHash: '0x' + Math.random().toString(16).substr(2, 16),
        contentHash: '0x' + Math.random().toString(16).substr(2, 16),
        createdAt: new Date().toISOString(),
        verified: false,
        onChain: false
      }));
    
    const existingClaims = userStorage.getClaims(user.id);
    userStorage.setClaims([...claims, ...existingClaims], user.id);

    navigate('/profile');
  };

  const getPlatformIcon = (platformId: string): string => {
    const platform = getPlatform(platformId);
    return platform?.icon || '';
  };

  return (
    <div className="onboarding-page">
      <div className="onboarding-container">
        <div className="progress-bar">
          <div className="progress" style={{ width: '66%' }}></div>
        </div>
        
        <h1>添加您的链接</h1>
        <p className="onboarding-subtitle">填写以下信息添加内容到您的主页</p>
        
        <div className="links-section">
          <h3>您选择的平台</h3>
          <div className="links-list">
            {links.map((link, index) => {
              const platform = getPlatform(link.platformId);
              return (
                <div key={link.platformId} className="link-input-row">
                  <div 
                    className="platform-icon-small" 
                    style={{ backgroundColor: platform?.color + '20' }}
                  >
                    <span>{getPlatformIcon(link.platformId)}</span>
                  </div>
                  <input
                    type="text"
                    value={link.url}
                    onChange={(e) => updateLink(index, e.target.value)}
                    placeholder={platform?.placeholder || '输入链接'}
                    className="link-input"
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="links-section">
          <h3>其他链接</h3>
          <div className="links-list">
            {additionalLinks.map((link, index) => (
              <div key={index} className="link-input-row">
                <div className="platform-icon-small generic">
                  <span></span>
                </div>
                <input
                  type="text"
                  value={link.url}
                  onChange={(e) => updateAdditionalLink(index, 'url', e.target.value)}
                  placeholder="输入链接"
                  className="link-input"
                />
              </div>
            ))}
          </div>
          <button onClick={addMoreLink} className="btn-add-link">
            + 添加更多链接
          </button>
        </div>

        <div className="onboarding-footer">
          <button onClick={() => navigate('/onboarding/platforms')} className="btn-back">
            返回
          </button>
          <button onClick={handleContinue} className="btn-continue">
            继续
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddLinks;
