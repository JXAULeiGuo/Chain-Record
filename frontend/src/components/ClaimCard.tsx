import React from 'react';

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
        <button onClick={() => alert('Download certificate')}>Download</button>
        <button onClick={() => alert('View details')}>Details</button>
      </div>
    </div>
  );
};

export default ClaimCard;
