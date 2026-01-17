import React, { useState } from 'react';

const VerifyClaim: React.FC = () => {
  const [url, setUrl] = useState('');
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/v1/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
      });

      if (response.ok) {
        const data = await response.json();
        setResults(data);
      } else {
        alert('No claims found for this URL');
        setResults(null);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error verifying URL');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="verify-claim">
      <h2>Verify Claim</h2>
      <form onSubmit={handleVerify}>
        <div className="form-group">
          <label htmlFor="verify-url">URL to verify:</label>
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
          {loading ? 'Verifying...' : 'Verify'}
        </button>
      </form>

      {results && (
        <div className="results">
          <h3>Verification Results</h3>
          <div className="result-item">
            <p><strong>Verified:</strong> {results.verified ? 'Yes' : 'No'}</p>
            <p><strong>Claims Found:</strong> {results.claims?.length || 0}</p>
            {results.claims && results.claims.map((claim: any, idx: number) => (
              <div key={idx} className="claim-details">
                <p><strong>Claim ID:</strong> {claim.claimId}</p>
                <p><strong>Owner:</strong> {claim.owner}</p>
                <p><strong>Status:</strong> {claim.status}</p>
                <p><strong>Timestamp:</strong> {claim.timestamp}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default VerifyClaim;
