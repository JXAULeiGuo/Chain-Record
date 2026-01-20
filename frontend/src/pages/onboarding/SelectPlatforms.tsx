import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { socialPlatforms } from '../../data/platforms';
import PlatformIcon from '../../components/PlatformIcon';
import { useAuth } from '../../contexts/AuthContext';
import userStorage from '../../utils/userStorage';
import '../../styles/Onboarding.css';

const ITEMS_PER_PAGE = 12;

const SelectPlatforms: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // 根据搜索过滤平台
  const filteredPlatforms = useMemo(() => {
    if (!searchQuery.trim()) {
      return socialPlatforms;
    }
    const query = searchQuery.toLowerCase();
    return socialPlatforms.filter(platform => 
      platform.name.toLowerCase().includes(query) ||
      platform.nameCn.toLowerCase().includes(query) ||
      platform.id.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  // 计算总页数
  const totalPages = Math.ceil(filteredPlatforms.length / ITEMS_PER_PAGE);

  // 当前页的平台
  const currentPlatforms = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredPlatforms.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredPlatforms, currentPage]);

  // 搜索时重置到第一页
  const handleSearch = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const togglePlatform = (platformId: string) => {
    if (selectedPlatforms.includes(platformId)) {
      setSelectedPlatforms(selectedPlatforms.filter(id => id !== platformId));
    } else {
      if (selectedPlatforms.length < 10) {
        setSelectedPlatforms([...selectedPlatforms, platformId]);
      }
    }
  };

  const handleContinue = () => {
    if (user?.id) {
      userStorage.setItem('selectedPlatforms', selectedPlatforms, user.id);
    }
    navigate('/onboarding/links');
  };

  return (
    <div className="onboarding-page">
      <div className="onboarding-container">
        <h1>选择您的社交平台</h1>
        <p className="onboarding-subtitle">选择最多 10 个平台开始使用，您可以随时更新</p>
        
        {/* 搜索框 */}
        <div className="search-box">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="搜索平台..."
            className="search-input"
          />
          {searchQuery && (
            <button 
              className="search-clear"
              onClick={() => handleSearch('')}
            >
              ×
            </button>
          )}
        </div>
        
        {/* 平台网格 */}
        <div className="platforms-grid">
          {currentPlatforms.map(platform => (
            <div
              key={platform.id}
              className={`platform-card ${selectedPlatforms.includes(platform.id) ? 'selected' : ''}`}
              onClick={() => togglePlatform(platform.id)}
            >
              <div className="platform-icon" style={{ backgroundColor: platform.color + '15' }}>
                <PlatformIcon platformId={platform.id} size={28} />
              </div>
              <span className="platform-name">{platform.nameCn}</span>
              {selectedPlatforms.includes(platform.id) && (
                <div className="selected-check">✓</div>
              )}
            </div>
          ))}
        </div>

        {/* 无结果提示 */}
        {filteredPlatforms.length === 0 && (
          <div className="no-results">
            <p>未找到匹配的平台</p>
          </div>
        )}

        {/* 分页控制 */}
        {totalPages > 1 && (
          <div className="pagination">
            <button 
              className="page-btn"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              ‹ 上一页
            </button>
            
            <div className="page-numbers">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  className={`page-number ${currentPage === page ? 'active' : ''}`}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              ))}
            </div>
            
            <button 
              className="page-btn"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              下一页 ›
            </button>
          </div>
        )}

        <div className="onboarding-footer">
          <p className="selected-count">已选择 {selectedPlatforms.length} 个平台</p>
          <button 
            onClick={handleContinue} 
            className="btn-continue"
            disabled={selectedPlatforms.length === 0}
          >
            继续
          </button>
        </div>
      </div>
    </div>
  );
};

export default SelectPlatforms;
