import React, { useState } from 'react';
import Modal from './Modal';

interface ClaimCardProps {
  claimId: string;
  url: string;
  status: 'PENDING' | 'CONFIRMED' | 'REVOKED';
  timestamp: string;
  txHash?: string;
}

const ClaimCard: React.FC<ClaimCardProps> = ({
  claimId,
  url,
  status,
  timestamp,
  txHash,
}) => {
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
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return '#27ae60';
      case 'PENDING':
        return '#f39c12';
      case 'REVOKED':
        return '#e74c3c';
      default:
        return '#95a5a6';
    }
  };

  const handleDownload = () => {
    showModal({
      title: '下载证书',
      message: '证书下载功能即将上线',
      type: 'success'
    });
  };

  const handleViewDetails = () => {
    showModal({
      title: '声明详情',
      message: `声明 ID: ${claimId}\n链接: ${url}\n状态: ${status}\n时间: ${new Date(timestamp).toLocaleString('zh-CN')}${txHash ? '\n交易哈希: ' + txHash : ''}`,
      type: 'success'
    });
  };

  return (
    <div className="claim-card" style={{ borderLeftColor: getStatusColor(status) }}>
      <div className="claim-header">
        <h4>{url}</h4>
        <span className="status-badge" style={{ backgroundColor: getStatusColor(status) }}>
          {status}
        </span>
      </div>

      <div className="claim-body">
        <p>
          <strong>Claim ID:</strong>
          <code>{claimId}</code>
        </p>
        <p>
          <strong>Created:</strong> {new Date(timestamp).toLocaleString()}
        </p>
        {txHash && (
          <p>
            <strong>TX Hash:</strong>
            <code>{txHash}</code>
          </p>
        )}
      </div>

      <div className="claim-actions">
        <button onClick={handleDownload}>下载</button>
        <button onClick={handleViewDetails}>详情</button>
      </div>
      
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

export default ClaimCard;
