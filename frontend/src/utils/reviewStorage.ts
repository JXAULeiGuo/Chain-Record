/**
 * 审核系统存储工具
 * 管理待审核链接队列和审核记录
 */

export interface ReviewItem {
  id: string;
  claimId: string;
  userId: string;          // 发布者ID
  userDisplayName: string; // 发布者显示名
  url: string;
  title: string;
  platformId?: string;
  createdAt: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewers: ReviewRecord[];  // 审核记录
  requiredReviews: number;    // 需要的审核数量
}

export interface ReviewRecord {
  reviewerId: string;
  reviewerName: string;
  result: 'approve' | 'reject';
  reviewedAt: string;
}

// 全局审核队列 key
const REVIEW_QUEUE_KEY = 'global_review_queue';
const USER_REVIEW_HISTORY_KEY = 'review_history';

export const reviewStorage = {
  // 获取所有待审核项目
  getReviewQueue: (): ReviewItem[] => {
    const data = localStorage.getItem(REVIEW_QUEUE_KEY);
    if (data) {
      try {
        return JSON.parse(data);
      } catch {
        return [];
      }
    }
    return [];
  },

  // 保存审核队列
  setReviewQueue: (queue: ReviewItem[]) => {
    localStorage.setItem(REVIEW_QUEUE_KEY, JSON.stringify(queue));
  },

  // 添加新的待审核项目
  addToReviewQueue: (item: Omit<ReviewItem, 'id' | 'status' | 'reviewers' | 'requiredReviews'>) => {
    const queue = reviewStorage.getReviewQueue();
    const newItem: ReviewItem = {
      ...item,
      id: 'rev_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
      status: 'pending',
      reviewers: [],
      requiredReviews: 3
    };
    queue.push(newItem);
    reviewStorage.setReviewQueue(queue);
    return newItem;
  },

  // 获取用户可以审核的项目（排除自己的，排除已审核过的）
  getAvailableForReview: (userId: string): ReviewItem[] => {
    const queue = reviewStorage.getReviewQueue();
    return queue.filter(item => 
      item.status === 'pending' && 
      item.userId !== userId &&
      !item.reviewers.some(r => r.reviewerId === userId)
    );
  },

  // 提交审核结果
  submitReview: (itemId: string, reviewerId: string, reviewerName: string, result: 'approve' | 'reject'): { 
    success: boolean; 
    finalResult?: 'approved' | 'rejected' | 'pending';
    creditsChange: number;
  } => {
    const queue = reviewStorage.getReviewQueue();
    const itemIndex = queue.findIndex(i => i.id === itemId);
    
    if (itemIndex === -1) {
      return { success: false, creditsChange: 0 };
    }

    const item = queue[itemIndex];
    
    // 检查是否已经审核过
    if (item.reviewers.some(r => r.reviewerId === reviewerId)) {
      return { success: false, creditsChange: 0 };
    }

    // 添加审核记录
    item.reviewers.push({
      reviewerId,
      reviewerName,
      result,
      reviewedAt: new Date().toISOString()
    });

    // 检查是否达到所需审核数量
    let finalResult: 'approved' | 'rejected' | 'pending' = 'pending';
    let creditsChange = 0;

    if (item.reviewers.length >= item.requiredReviews) {
      const approveCount = item.reviewers.filter(r => r.result === 'approve').length;
      
      if (approveCount === item.requiredReviews) {
        // 全部通过，判定为原创
        item.status = 'approved';
        finalResult = 'approved';
        // 所有审核者各获得1积分（在调用处处理）
        creditsChange = 1;
      } else {
        // 有人拒绝，判定为非原创
        item.status = 'rejected';
        finalResult = 'rejected';
        // 根据最终结果判断是否误判
        // 如果最终是拒绝，投通过票的人误判，扣1分
        // 如果最终是通过，投拒绝票的人误判，扣1分
        // 这里返回当前审核者的结果
        creditsChange = result === 'reject' ? 1 : -1;
      }
    }

    queue[itemIndex] = item;
    reviewStorage.setReviewQueue(queue);

    // 记录用户的审核历史
    reviewStorage.addToUserHistory(reviewerId, itemId, result);

    return { success: true, finalResult, creditsChange };
  },

  // 获取用户的审核历史
  getUserReviewHistory: (userId: string): string[] => {
    const key = `${userId}_${USER_REVIEW_HISTORY_KEY}`;
    const data = localStorage.getItem(key);
    if (data) {
      try {
        return JSON.parse(data);
      } catch {
        return [];
      }
    }
    return [];
  },

  // 添加到用户审核历史
  addToUserHistory: (userId: string, itemId: string, _result: 'approve' | 'reject') => {
    const key = `${userId}_${USER_REVIEW_HISTORY_KEY}`;
    const history = reviewStorage.getUserReviewHistory(userId);
    history.push(itemId);
    localStorage.setItem(key, JSON.stringify(history));
  },

  // 根据 claimId 获取审核项目
  getReviewItemByClaimId: (claimId: string): ReviewItem | null => {
    const queue = reviewStorage.getReviewQueue();
    return queue.find(item => item.claimId === claimId) || null;
  },

  // 获取用户的待审核项目统计
  getUserPendingCount: (userId: string): number => {
    const queue = reviewStorage.getReviewQueue();
    return queue.filter(item => 
      item.status === 'pending' && 
      item.userId !== userId &&
      !item.reviewers.some(r => r.reviewerId === userId)
    ).length;
  }
};

export default reviewStorage;
