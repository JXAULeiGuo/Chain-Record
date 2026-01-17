import React, { useState } from 'react';

const CreateClaim: React.FC = () => {
  const [url, setUrl] = useState('');
  const [platform, setPlatform] = useState('BLOG');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/v1/claims', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          url,
          platform,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        alert(`Claim created: ${data.claim.claimId}`);
        setUrl('');
      } else {
        alert('Failed to create claim');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error creating claim');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-claim">
      <h2>Submit New Claim</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="url">URL:</label>
          <input
            id="url"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/article"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="platform">Platform:</label>
          <select
            id="platform"
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
          >
            <option value="BLOG">Blog</option>
            <option value="X">X (Twitter)</option>
            <option value="MEDIUM">Medium</option>
            <option value="GITHUB">GitHub</option>
            <option value="OTHER">Other</option>
          </select>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Submitting...' : 'Submit Claim'}
        </button>
      </form>
    </div>
  );
};

export default CreateClaim;
