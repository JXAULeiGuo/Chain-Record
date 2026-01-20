import React, { useState, useEffect } from 'react';
import { getPlatform } from '../data/platforms';
import Modal from '../components/Modal';
import PlatformIcon from '../components/PlatformIcon';
import { useAuth } from '../contexts/AuthContext';
import userStorage from '../utils/userStorage';

interface UserAccount {
  id: string;
  platformId: string;
  url: string;
  verified: boolean;
}

const CreateClaim: React.FC = () => {
  const { user } = useAuth();
  const [url, setUrl] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [userAccounts, setUserAccounts] = useState<UserAccount[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Modal 状态
  const [modalOpen, setModalOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState<{
    title: string;
    message: string;
    type: 'success' | 'error' | 'warning' | 'confirm';
  }>({ title: '', message: '', type: 'success' });
  
  const showModal = (config: typeof modalConfig) => {
    setModalConfig(config);
    setModalOpen(true);
  };

  useEffect(() => {
    // 使用用户特定存储获取用户已添加的社交账号
    if (user?.id) {
      const accounts = userStorage.getAccounts(user.id);
      setUserAccounts(accounts);
      if (accounts.length > 0) {
        setSelectedAccountId(accounts[0].id);
      }
    }
  }, [user?.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 获取选中的账号
      const selectedAccount = userAccounts.find(a => a.id === selectedAccountId);
      const platform = selectedAccount ? getPlatform(selectedAccount.platformId) : null;

      // 创建新声明对象
      const newClaim = {
        id: 'clm_' + Date.now(),
        url,
        title: url,
        platformId: selectedAccount?.platformId || 'other',
        platformName: platform?.nameCn || '其他',
        accountId: selectedAccountId || null,
        urlHash: '0x' + Math.random().toString(16).substr(2),
        contentHash: '0x' + Math.random().toString(16).substr(2),
        createdAt: new Date().toISOString(),
        verified: false,
        onChain: false,
      };

      // 使用用户特定存储获取现有声明
      const claims = user?.id ? userStorage.getClaims(user.id) : [];
      
      // 添加新声明到列表开头
      claims.unshift(newClaim);
      
      // 保存回用户特定存储
      if (user?.id) {
        userStorage.setClaims(claims, user.id);
      }

      showModal({
        title: '创建成功',
        message: `链接已创建: ${newClaim.id}`,
        type: 'success'
      });
      setUrl('');
      
      // 延迟重定向，让用户看到成功提示
      setTimeout(() => {
        window.location.href = '/profile';
      }, 1500);
    } catch (error) {
      console.error('Error:', error);
      showModal({
        title: '创建失败',
        message: '创建失败，请重试',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-claim">
      <h2>添加新链接</h2>
      
      {userAccounts.length === 0 ? (
        <div className="no-accounts-notice">
          <p>您还没有添加社交平台账号</p>
          <a href="/onboarding/platforms" className="btn-add-platforms">
            + 先添加社交平台
          </a>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="account">选择平台账号：</label>
            <div className="account-selector">
              {userAccounts.map(account => {
                const platform = getPlatform(account.platformId);
                return (
                  <div
                    key={account.id}
                    className={`account-option ${selectedAccountId === account.id ? 'selected' : ''}`}
                    onClick={() => setSelectedAccountId(account.id)}
                  >
                    <PlatformIcon platformId={account.platformId} size={20} />
                    <span className="account-name">{platform?.nameCn || account.platformId}</span>
                    {selectedAccountId === account.id && <span className="check">✓</span>}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="url">链接地址：</label>
            <input
              id="url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/article"
              required
            />
          </div>

          <button type="submit" disabled={loading || !selectedAccountId}>
            {loading ? '提交中...' : '提交上链'}
          </button>
        </form>
      )}
      
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
      />
    </div>
  );
};

export default CreateClaim;
