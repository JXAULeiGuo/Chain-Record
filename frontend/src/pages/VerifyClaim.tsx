import React, { useState } from 'react';
import Modal from '../components/Modal';
import { useAuth } from '../contexts/AuthContext';
import userStorage from '../utils/userStorage';

const VerifyClaim: React.FC = () => {
  const { user } = useAuth();
  const [url, setUrl] = useState('');
  const [results, setResults] = useState<any>(null);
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

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 使用用户特定存储查找匹配的声明
      const claims = user?.id ? userStorage.getClaims(user.id) : [];
      
      const matchingClaims = claims.filter((c: any) => 
        c.url === url || c.url.includes(url) || url.includes(c.url)
      );

      if (matchingClaims.length > 0) {
        setResults({
          verified: true,
          claims: matchingClaims.map((c: any) => ({
            claimId: c.id,
            owner: '当前用户',
            status: c.onChain ? '已上链' : '待上链',
            timestamp: c.createdAt
          }))
        });
      } else {
        showModal({
          title: '未找到记录',
          message: '未找到此链接的声明记录',
          type: 'warning'
        });
        setResults(null);
      }
    } catch (error) {
      console.error('Error:', error);
      showModal({
        title: '验证失败',
        message: '验证失败，请重试',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="verify-claim">
      <h2>验证链接</h2>
      <form onSubmit={handleVerify}>
        <div className="form-group">
          <label htmlFor="verify-url">输入要验证的链接：</label>
          <input
            id="verify-url"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/article"
            required
          />
        </div>
        <button type="submit" disabled={loading}>
          {loading ? '验证中...' : '验证'}
        </button>
      </form>

      {results && (
        <div className="results">
          <h3>验证结果</h3>
          <div className="result-item">
            <p><strong>是否已验证：</strong> {results.verified ? '是 ✓' : '否'}</p>
            <p><strong>找到声明数：</strong> {results.claims?.length || 0}</p>
            {results.claims && results.claims.map((claim: any, idx: number) => (
              <div key={idx} className="claim-details">
                <p><strong>声明 ID：</strong> {claim.claimId}</p>
                <p><strong>所有者：</strong> {claim.owner}</p>
                <p><strong>状态：</strong> {claim.status}</p>
                <p><strong>时间戳：</strong> {new Date(claim.timestamp).toLocaleString('zh-CN')}</p>
              </div>
            ))}
          </div>
        </div>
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

export default VerifyClaim;
