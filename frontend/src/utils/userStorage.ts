/**
 * 用户数据存储工具
 * 为每个用户提供独立的数据存储空间
 */

// 获取当前用户ID
export const getCurrentUserId = (): string | null => {
  const userStr = localStorage.getItem('user');
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      return user.id || null;
    } catch {
      return null;
    }
  }
  return null;
};

// 获取当前用户邮箱（用作唯一标识）
export const getCurrentUserEmail = (): string | null => {
  const userStr = localStorage.getItem('user');
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      return user.email || null;
    } catch {
      return null;
    }
  }
  return null;
};

// 生成用户特定的存储 key
export const getUserKey = (key: string, userId?: string): string => {
  const uid = userId || getCurrentUserId();
  if (!uid) {
    console.warn('No user ID found, using global key');
    return key;
  }
  return `${uid}_${key}`;
};

// 用户数据存储
export const userStorage = {
  // 获取用户特定数据
  getItem: <T>(key: string, userId?: string): T | null => {
    const userKey = getUserKey(key, userId);
    const data = localStorage.getItem(userKey);
    if (data) {
      try {
        return JSON.parse(data) as T;
      } catch {
        return null;
      }
    }
    return null;
  },

  // 设置用户特定数据
  setItem: <T>(key: string, value: T, userId?: string): void => {
    const userKey = getUserKey(key, userId);
    localStorage.setItem(userKey, JSON.stringify(value));
  },

  // 删除用户特定数据
  removeItem: (key: string, userId?: string): void => {
    const userKey = getUserKey(key, userId);
    localStorage.removeItem(userKey);
  },

  // 获取用户的 claims
  getClaims: (userId?: string) => {
    return userStorage.getItem<any[]>('claims', userId) || [];
  },

  // 保存用户的 claims
  setClaims: (claims: any[], userId?: string) => {
    userStorage.setItem('claims', claims, userId);
  },

  // 获取用户的 accounts
  getAccounts: (userId?: string) => {
    return userStorage.getItem<any[]>('accounts', userId) || [];
  },

  // 保存用户的 accounts
  setAccounts: (accounts: any[], userId?: string) => {
    userStorage.setItem('accounts', accounts, userId);
  },

  // 获取已完成的引导步骤
  getOnboardingComplete: (userId?: string) => {
    return userStorage.getItem<boolean>('onboarding_complete', userId) || false;
  },

  // 设置引导完成状态
  setOnboardingComplete: (complete: boolean, userId?: string) => {
    userStorage.setItem('onboarding_complete', complete, userId);
  },

  // 获取用户积分（新用户默认10积分）
  getCredits: (userId?: string): number => {
    const credits = userStorage.getItem<number>('credits', userId);
    return credits !== null ? credits : 10; // 默认10积分
  },

  // 设置用户积分
  setCredits: (credits: number, userId?: string) => {
    userStorage.setItem('credits', credits, userId);
  },

  // 增加积分
  addCredits: (amount: number, userId?: string) => {
    const current = userStorage.getCredits(userId);
    userStorage.setCredits(current + amount, userId);
    return current + amount;
  },

  // 扣除积分（返回是否成功）
  deductCredits: (amount: number, userId?: string): boolean => {
    const current = userStorage.getCredits(userId);
    if (current >= amount) {
      userStorage.setCredits(current - amount, userId);
      return true;
    }
    return false;
  },

  // 获取主页访问次数
  getProfileViews: (userId?: string): number => {
    const views = userStorage.getItem<number>('profile_views', userId);
    return views !== null ? views : 0;
  },

  // 设置主页访问次数
  setProfileViews: (views: number, userId?: string) => {
    userStorage.setItem('profile_views', views, userId);
  },

  // 增加主页访问次数
  incrementProfileViews: (userId?: string): number => {
    const current = userStorage.getProfileViews(userId);
    const newCount = current + 1;
    userStorage.setProfileViews(newCount, userId);
    return newCount;
  }
};

// 迁移旧数据到用户特定存储（一次性迁移）
export const migrateUserData = (userId: string): void => {
  // 检查是否已迁移
  const migrated = localStorage.getItem(`${userId}_data_migrated`);
  if (migrated) return;

  // 迁移 claims
  const oldClaims = localStorage.getItem('claims');
  if (oldClaims && !localStorage.getItem(`${userId}_claims`)) {
    localStorage.setItem(`${userId}_claims`, oldClaims);
  }

  // 迁移 accounts
  const oldAccounts = localStorage.getItem('accounts');
  if (oldAccounts && !localStorage.getItem(`${userId}_accounts`)) {
    localStorage.setItem(`${userId}_accounts`, oldAccounts);
  }

  // 标记已迁移
  localStorage.setItem(`${userId}_data_migrated`, 'true');
};

export default userStorage;
