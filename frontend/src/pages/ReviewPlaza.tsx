import React, { useState, useEffect, useCallback } from 'react';
import Modal from '../components/Modal';
import { useAuth } from '../contexts/AuthContext';
import { useCredits } from '../contexts/CreditsContext';
import { reviewStorage, ReviewItem } from '../utils/reviewStorage';
import PlatformIcon from '../components/PlatformIcon';
import { getPlatform } from '../data/platforms';
import '../styles/ReviewPlaza.css';

const ReviewPlaza: React.FC = () => {
  const { user, isLoggedIn } = useAuth();
  const { credits, addCredits, deductCredits, refreshCredits } = useCredits();
  const [availableItems, setAvailableItems] = useState<ReviewItem[]>([]);
  const [currentItem, setCurrentItem] = useState<ReviewItem | null>(null);
  const [loading] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  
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

  const loadAvailableItems = useCallback(() => {
    if (user?.id) {
      const items = reviewStorage.getAvailableForReview(user.id);
      setAvailableItems(items);
      // 随机选择一个待审核项目
      if (items.length > 0 && !currentItem) {
        const randomIndex = Math.floor(Math.random() * items.length);
        setCurrentItem(items[randomIndex]);
      }
    }
  }, [user?.id, currentItem]);

  useEffect(() => {
    loadAvailableItems();
  }, [loadAvailableItems]);

  const handleReview = async (result: 'approve' | 'reject') => {
    if (!user?.id || !currentItem) return;
    
    setReviewing(true);
    
    try {
      const reviewResult = reviewStorage.submitReview(
        currentItem.id,
        user.id,
        user.displayName || user.username,
        result
      );
      
      if (reviewResult.success) {
        // 处理积分变化
        if (reviewResult.finalResult === 'approved') {
          // 审核通过，所有审核者获得1积分
          addCredits(1);
          showModal({
            title: '🎉 审核完成',
            message: `该链接已被判定为原创！您获得了 1 积分奖励。\n当前积分：${credits + 1}`,
            type: 'success'
          });
        } else if (reviewResult.finalResult === 'rejected') {
          // 审核被拒绝
          if (result === 'reject') {
            // 投了拒绝票（正确判断）
            addCredits(1);
            showModal({
              title: '审核完成',
              message: `该链接被判定为非原创。您的判断正确，获得 1 积分！\n当前积分：${credits + 1}`,
              type: 'success'
            });
          } else {
            // 投了通过票（误判）
            deductCredits(1);
            showModal({
              title: '审核完成',
              message: `该链接被判定为非原创。您的判断有误，扣除 1 积分。\n当前积分：${credits - 1}`,
              type: 'warning'
            });
          }
        } else {
          // 还在等待其他审核者
          showModal({
            title: '审核已提交',
            message: `感谢您的审核！还需要 ${currentItem.requiredReviews - currentItem.reviewers.length - 1} 人审核才能得出最终结果。`,
            type: 'success'
          });
        }
        
        // 刷新积分和待审核列表
        refreshCredits();
        setCurrentItem(null);
        loadAvailableItems();
      }
    } catch (error) {
      console.error('Review error:', error);
      showModal({
        title: '审核失败',
        message: '提交审核时出错，请重试',
        type: 'error'
      });
    } finally {
      setReviewing(false);
    }
  };

  const handleSkip = () => {
    // 跳过当前项目，随机选择下一个
    const otherItems = availableItems.filter(item => item.id !== currentItem?.id);
    if (otherItems.length > 0) {
      const randomIndex = Math.floor(Math.random() * otherItems.length);
      setCurrentItem(otherItems[randomIndex]);
    } else {
      setCurrentItem(null);
    }
  };

  const handleConfirmReview = (result: 'approve' | 'reject') => {
    const actionText = result === 'approve' ? '判定为原创' : '判定为非原创';
    showModal({
      title: '确认审核',
      message: `确定要${actionText}吗？如果最终结果与您的判断不符，将扣除 1 积分。`,
      type: 'confirm',
      onConfirm: () => handleReview(result)
    });
  };

  if (!isLoggedIn) {
    return (
      <div className="review-plaza">
        <div className="plaza-container">
          <div className="not-logged-in">
            <h2>🔍 审核广场</h2>
            <p>请先登录后参与审核，赚取积分</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="review-plaza">
      <div className="plaza-container">
        {/* 头部信息 */}
        <div className="plaza-header">
          <div className="header-left">
            <h2>🔍 审核广场</h2>
            <p className="subtitle">审核他人的链接内容，赚取积分奖励</p>
          </div>
          <div className="header-right">
            <div className="credits-display">
              <span className="credits-label">我的积分</span>
              <span className="credits-value">{credits}</span>
            </div>
            <div className="pending-count">
              待审核: {availableItems.length} 个
            </div>
          </div>
        </div>

        {/* 审核规则说明 */}
        <div className="rules-card">
          <h4>📋 审核规则</h4>
          <ul>
            <li>每个链接需要 <strong>3 位用户</strong> 审核</li>
            <li>全部通过才判定为 <strong>原创</strong>，每位审核者获得 <strong>1 积分</strong></li>
            <li>如有拒绝则判定为 <strong>非原创</strong>，判断正确者获得 <strong>1 积分</strong></li>
            <li>误判将 <strong>扣除 1 积分</strong></li>
            <li>您不能审核自己发布的链接</li>
          </ul>
        </div>

        {/* 当前审核项目 */}
        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>加载中...</p>
          </div>
        ) : currentItem ? (
          <div className="review-card">
            <div className="review-card-header">
              <span className="review-label">待审核链接</span>
              <span className="reviewer-count">
                已有 {currentItem.reviewers.length}/{currentItem.requiredReviews} 人审核
              </span>
            </div>
            
            <div className="review-content">
              <div className="content-publisher">
                <span className="publisher-label">发布者：</span>
                <span className="publisher-name">{currentItem.userDisplayName}</span>
              </div>
              
              <div className="content-link">
                <div className="link-icon">
                  {currentItem.platformId ? (
                    <PlatformIcon platformId={currentItem.platformId} size={24} />
                  ) : (
                    <span>🔗</span>
                  )}
                </div>
                <div className="link-info">
                  <h3 className="link-title">{currentItem.title}</h3>
                  <a 
                    href={currentItem.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="link-url"
                  >
                    {currentItem.url}
                  </a>
                </div>
              </div>

              {currentItem.platformId && (
                <div className="content-platform">
                  <span className="platform-label">平台：</span>
                  <span className="platform-name">
                    {getPlatform(currentItem.platformId)?.nameCn || currentItem.platformId}
                  </span>
                </div>
              )}

              <div className="content-time">
                <span className="time-label">发布时间：</span>
                <span className="time-value">
                  {new Date(currentItem.createdAt).toLocaleString('zh-CN')}
                </span>
              </div>
            </div>

            <div className="review-actions">
              <button 
                className="btn-approve"
                onClick={() => handleConfirmReview('approve')}
                disabled={reviewing}
              >
                ✓ 原创
              </button>
              <button 
                className="btn-reject"
                onClick={() => handleConfirmReview('reject')}
                disabled={reviewing}
              >
                ✗ 非原创
              </button>
              <button 
                className="btn-skip"
                onClick={handleSkip}
                disabled={reviewing}
              >
                跳过
              </button>
            </div>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">🎉</div>
            <h3>暂无待审核内容</h3>
            <p>当前没有需要您审核的链接，请稍后再来</p>
          </div>
        )}

        {/* 最近审核记录 */}
        {availableItems.length > 1 && currentItem && (
          <div className="queue-info">
            <p>还有 {availableItems.length - 1} 个链接等待审核</p>
          </div>
        )}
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

export default ReviewPlaza;
