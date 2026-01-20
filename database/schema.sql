-- ================================================================
-- Chain-Record / LinkChain 数据库设计
-- MySQL 8.0+
-- 数据库连接信息:
--   jdbc_url: jdbc:mysql://127.0.0.1:3306/chain_record?useUnicode=true&characterEncoding=UTF-8&tinyInt1isBit=false
--   jdbc_username: root
--   jdbc_password: 00000000
-- ================================================================

-- 创建数据库
CREATE DATABASE IF NOT EXISTS chain_record
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE chain_record;

-- ================================================================
-- 1. 用户表 (users)
-- 存储用户基本信息、认证信息
-- ================================================================
DROP TABLE IF EXISTS users;
CREATE TABLE users (
  id VARCHAR(64) NOT NULL COMMENT '用户唯一ID (如: user_abc123)',
  username VARCHAR(50) NOT NULL COMMENT '用户名',
  display_name VARCHAR(100) DEFAULT NULL COMMENT '显示名称',
  email VARCHAR(255) NOT NULL COMMENT '邮箱地址',
  password_hash VARCHAR(255) NOT NULL COMMENT '密码哈希值',
  bio TEXT DEFAULT NULL COMMENT '个人简介',
  avatar VARCHAR(500) DEFAULT NULL COMMENT '头像URL',
  theme_id VARCHAR(50) DEFAULT 'minimal' COMMENT '主题ID',
  credits INT DEFAULT 10 COMMENT '积分余额，新用户默认10积分',
  profile_views INT DEFAULT 0 COMMENT '主页被访问次数',
  onboarding_complete TINYINT(1) DEFAULT 0 COMMENT '是否完成引导',
  status TINYINT DEFAULT 1 COMMENT '状态: 0-禁用, 1-正常',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  last_login_at DATETIME DEFAULT NULL COMMENT '最后登录时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_email (email),
  UNIQUE KEY uk_username (username),
  KEY idx_created_at (created_at),
  KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- ================================================================
-- 2. 社交账号表 (social_accounts)
-- 存储用户绑定的社交平台账号
-- ================================================================
DROP TABLE IF EXISTS social_accounts;
CREATE TABLE social_accounts (
  id VARCHAR(64) NOT NULL COMMENT '账号ID (如: acc_xxx)',
  user_id VARCHAR(64) NOT NULL COMMENT '所属用户ID',
  platform_id VARCHAR(50) NOT NULL COMMENT '平台标识 (如: twitter, instagram, bilibili)',
  platform_url VARCHAR(500) NOT NULL COMMENT '平台链接地址',
  platform_username VARCHAR(100) DEFAULT NULL COMMENT '平台上的用户名',
  is_verified TINYINT(1) DEFAULT 0 COMMENT '是否已验证',
  verified_at DATETIME DEFAULT NULL COMMENT '验证时间',
  display_order INT DEFAULT 0 COMMENT '显示顺序',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (id),
  KEY idx_user_id (user_id),
  KEY idx_platform_id (platform_id),
  UNIQUE KEY uk_user_platform (user_id, platform_id, platform_url(255)),
  CONSTRAINT fk_social_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='社交账号表';

-- ================================================================
-- 3. 链接声明表 (claims)
-- 存储用户声明的链接/内容所有权
-- ================================================================
DROP TABLE IF EXISTS claims;
CREATE TABLE claims (
  id VARCHAR(64) NOT NULL COMMENT '声明ID (如: clm_xxx)',
  user_id VARCHAR(64) NOT NULL COMMENT '所属用户ID',
  title VARCHAR(255) DEFAULT NULL COMMENT '链接标题',
  url VARCHAR(1000) NOT NULL COMMENT '链接地址',
  url_hash VARCHAR(64) NOT NULL COMMENT 'URL的哈希值',
  content_hash VARCHAR(64) DEFAULT NULL COMMENT '内容哈希值',
  platform_id VARCHAR(50) DEFAULT 'website' COMMENT '平台标识',
  is_on_chain TINYINT(1) DEFAULT 0 COMMENT '是否已上链',
  tx_hash VARCHAR(128) DEFAULT NULL COMMENT '区块链交易哈希',
  chain_id INT DEFAULT NULL COMMENT '区块链ID',
  block_number BIGINT DEFAULT NULL COMMENT '区块编号',
  is_verified TINYINT(1) DEFAULT 0 COMMENT '是否已验证',
  verified_at DATETIME DEFAULT NULL COMMENT '验证时间',
  status TINYINT DEFAULT 1 COMMENT '状态: 0-删除, 1-正常, 2-审核中',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (id),
  KEY idx_user_id (user_id),
  KEY idx_url_hash (url_hash),
  KEY idx_platform_id (platform_id),
  KEY idx_is_on_chain (is_on_chain),
  KEY idx_created_at (created_at),
  CONSTRAINT fk_claim_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='链接声明表';

-- ================================================================
-- 4. 审核队列表 (review_queue)
-- 存储待审核的链接
-- ================================================================
DROP TABLE IF EXISTS review_queue;
CREATE TABLE review_queue (
  id VARCHAR(64) NOT NULL COMMENT '审核项ID (如: rev_xxx)',
  claim_id VARCHAR(64) NOT NULL COMMENT '关联的声明ID',
  user_id VARCHAR(64) NOT NULL COMMENT '发布者ID',
  user_display_name VARCHAR(100) DEFAULT NULL COMMENT '发布者显示名',
  url VARCHAR(1000) NOT NULL COMMENT '待审核链接',
  title VARCHAR(255) DEFAULT NULL COMMENT '链接标题',
  platform_id VARCHAR(50) DEFAULT NULL COMMENT '平台标识',
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending' COMMENT '审核状态',
  required_reviews INT DEFAULT 3 COMMENT '需要的审核人数',
  approve_count INT DEFAULT 0 COMMENT '通过票数',
  reject_count INT DEFAULT 0 COMMENT '拒绝票数',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  completed_at DATETIME DEFAULT NULL COMMENT '审核完成时间',
  PRIMARY KEY (id),
  KEY idx_claim_id (claim_id),
  KEY idx_user_id (user_id),
  KEY idx_status (status),
  KEY idx_created_at (created_at),
  CONSTRAINT fk_review_claim FOREIGN KEY (claim_id) REFERENCES claims(id) ON DELETE CASCADE,
  CONSTRAINT fk_review_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='审核队列表';

-- ================================================================
-- 5. 审核记录表 (review_records)
-- 存储每次审核的详细记录
-- ================================================================
DROP TABLE IF EXISTS review_records;
CREATE TABLE review_records (
  id BIGINT AUTO_INCREMENT NOT NULL COMMENT '记录ID',
  review_id VARCHAR(64) NOT NULL COMMENT '审核项ID',
  reviewer_id VARCHAR(64) NOT NULL COMMENT '审核者ID',
  reviewer_name VARCHAR(100) DEFAULT NULL COMMENT '审核者显示名',
  result ENUM('approve', 'reject') NOT NULL COMMENT '审核结果',
  comment TEXT DEFAULT NULL COMMENT '审核备注',
  credits_change INT DEFAULT 0 COMMENT '积分变动',
  reviewed_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '审核时间',
  PRIMARY KEY (id),
  KEY idx_review_id (review_id),
  KEY idx_reviewer_id (reviewer_id),
  KEY idx_reviewed_at (reviewed_at),
  UNIQUE KEY uk_review_reviewer (review_id, reviewer_id),
  CONSTRAINT fk_record_review FOREIGN KEY (review_id) REFERENCES review_queue(id) ON DELETE CASCADE,
  CONSTRAINT fk_record_reviewer FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='审核记录表';

-- ================================================================
-- 6. 积分流水表 (credits_log)
-- 记录用户积分变动历史
-- ================================================================
DROP TABLE IF EXISTS credits_log;
CREATE TABLE credits_log (
  id BIGINT AUTO_INCREMENT NOT NULL COMMENT '流水ID',
  user_id VARCHAR(64) NOT NULL COMMENT '用户ID',
  change_amount INT NOT NULL COMMENT '变动金额 (正数增加，负数减少)',
  balance_after INT NOT NULL COMMENT '变动后余额',
  change_type ENUM('register', 'review_earn', 'review_penalty', 'chain_cost', 'admin_adjust') NOT NULL COMMENT '变动类型',
  related_id VARCHAR(64) DEFAULT NULL COMMENT '关联ID (如审核ID、声明ID)',
  description VARCHAR(255) DEFAULT NULL COMMENT '变动说明',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  KEY idx_user_id (user_id),
  KEY idx_change_type (change_type),
  KEY idx_created_at (created_at),
  CONSTRAINT fk_credits_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='积分流水表';

-- ================================================================
-- 7. 访问记录表 (profile_visits)
-- 记录用户主页的访问情况 (可选，用于详细统计)
-- ================================================================
DROP TABLE IF EXISTS profile_visits;
CREATE TABLE profile_visits (
  id BIGINT AUTO_INCREMENT NOT NULL COMMENT '记录ID',
  profile_user_id VARCHAR(64) NOT NULL COMMENT '被访问的用户ID',
  visitor_id VARCHAR(64) DEFAULT NULL COMMENT '访问者ID (可为空，表示匿名访问)',
  visitor_ip VARCHAR(45) DEFAULT NULL COMMENT '访问者IP',
  visitor_ua VARCHAR(500) DEFAULT NULL COMMENT '访问者User-Agent',
  referer VARCHAR(500) DEFAULT NULL COMMENT '来源页面',
  visited_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '访问时间',
  PRIMARY KEY (id),
  KEY idx_profile_user_id (profile_user_id),
  KEY idx_visitor_id (visitor_id),
  KEY idx_visited_at (visited_at),
  CONSTRAINT fk_visit_profile_user FOREIGN KEY (profile_user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='访问记录表';

-- ================================================================
-- 8. 用户会话表 (user_sessions)
-- 用于管理用户登录会话
-- ================================================================
DROP TABLE IF EXISTS user_sessions;
CREATE TABLE user_sessions (
  id VARCHAR(128) NOT NULL COMMENT '会话ID/Token',
  user_id VARCHAR(64) NOT NULL COMMENT '用户ID',
  device_info VARCHAR(255) DEFAULT NULL COMMENT '设备信息',
  ip_address VARCHAR(45) DEFAULT NULL COMMENT 'IP地址',
  expires_at DATETIME NOT NULL COMMENT '过期时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  KEY idx_user_id (user_id),
  KEY idx_expires_at (expires_at),
  CONSTRAINT fk_session_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户会话表';

-- ================================================================
-- 9. 平台配置表 (platforms)
-- 存储支持的社交平台信息
-- ================================================================
DROP TABLE IF EXISTS platforms;
CREATE TABLE platforms (
  id VARCHAR(50) NOT NULL COMMENT '平台标识',
  name VARCHAR(100) NOT NULL COMMENT '平台英文名',
  name_cn VARCHAR(100) NOT NULL COMMENT '平台中文名',
  icon VARCHAR(50) DEFAULT NULL COMMENT '图标标识',
  color VARCHAR(20) DEFAULT '#666666' COMMENT '主题色',
  url_pattern VARCHAR(255) DEFAULT NULL COMMENT 'URL匹配模式',
  placeholder VARCHAR(255) DEFAULT NULL COMMENT '输入框占位文本',
  display_order INT DEFAULT 0 COMMENT '显示顺序',
  is_active TINYINT(1) DEFAULT 1 COMMENT '是否启用',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  KEY idx_is_active (is_active),
  KEY idx_display_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='平台配置表';

-- ================================================================
-- 初始化平台数据
-- ================================================================
INSERT INTO platforms (id, name, name_cn, icon, color, url_pattern, placeholder, display_order) VALUES
('instagram', 'Instagram', 'Instagram', 'IG', '#E4405F', 'https://instagram.com/', 'instagram.com/username', 1),
('whatsapp', 'WhatsApp', 'WhatsApp', 'WA', '#25D366', 'https://wa.me/', 'WhatsApp 电话号码', 2),
('tiktok', 'TikTok', '抖音国际版', 'TT', '#000000', 'https://tiktok.com/@', '@username', 3),
('youtube', 'YouTube', 'YouTube', 'YT', '#FF0000', 'https://youtube.com/@', 'youtube.com/@channel', 4),
('website', 'Personal Website', '个人网站', 'WEB', '#333333', NULL, 'https://yourwebsite.com', 5),
('spotify', 'Spotify', 'Spotify', 'SP', '#1DB954', 'https://open.spotify.com/', 'Spotify 链接', 6),
('threads', 'Threads', 'Threads', 'TH', '#000000', 'https://threads.net/@', '@username', 7),
('facebook', 'Facebook', '脸书', 'FB', '#1877F2', 'https://facebook.com/', 'facebook.com/username', 8),
('twitter', 'X', 'X (推特)', 'X', '#000000', 'https://x.com/', '@username', 9),
('soundcloud', 'SoundCloud', 'SoundCloud', 'SC', '#FF5500', 'https://soundcloud.com/', 'soundcloud.com/username', 10),
('snapchat', 'Snapchat', 'Snapchat', 'SN', '#FFFC00', 'https://snapchat.com/add/', 'snapchat.com/add/username', 11),
('pinterest', 'Pinterest', 'Pinterest', 'PI', '#E60023', 'https://pinterest.com/', 'pinterest.com/username', 12),
('apple-music', 'Apple Music', 'Apple Music', 'AM', '#FA2D48', NULL, 'Apple Music 链接', 13),
('bilibili', 'Bilibili', '哔哩哔哩', 'B站', '#00A1D6', 'https://space.bilibili.com/', 'space.bilibili.com/uid', 14),
('weibo', 'Weibo', '微博', '微博', '#E6162D', 'https://weibo.com/u/', 'weibo.com/u/uid', 15),
('wechat', 'WeChat', '微信', '微信', '#07C160', NULL, '微信号', 16),
('xiaohongshu', 'Xiaohongshu', '小红书', '小红书', '#FE2C55', NULL, '小红书号', 17),
('douyin', 'Douyin', '抖音', '抖音', '#000000', NULL, '抖音号', 18),
('github', 'GitHub', 'GitHub', 'GH', '#181717', 'https://github.com/', 'github.com/username', 19),
('linkedin', 'LinkedIn', '领英', 'LI', '#0A66C2', 'https://linkedin.com/in/', 'linkedin.com/in/username', 20),
('telegram', 'Telegram', 'Telegram', 'TG', '#26A5E4', 'https://t.me/', '@username', 21),
('discord', 'Discord', 'Discord', 'DC', '#5865F2', NULL, 'Discord 服务器链接', 22);

-- ================================================================
-- 创建视图: 用户概览
-- ================================================================
CREATE OR REPLACE VIEW v_user_overview AS
SELECT 
  u.id,
  u.username,
  u.display_name,
  u.email,
  u.bio,
  u.credits,
  u.profile_views,
  u.created_at,
  (SELECT COUNT(*) FROM social_accounts sa WHERE sa.user_id = u.id) AS account_count,
  (SELECT COUNT(*) FROM claims c WHERE c.user_id = u.id) AS claim_count,
  (SELECT COUNT(*) FROM claims c WHERE c.user_id = u.id AND c.is_on_chain = 1) AS onchain_count,
  (SELECT COUNT(*) FROM review_records rr WHERE rr.reviewer_id = u.id) AS review_count
FROM users u
WHERE u.status = 1;

-- ================================================================
-- 创建视图: 待审核项目概览
-- ================================================================
CREATE OR REPLACE VIEW v_pending_reviews AS
SELECT 
  rq.id,
  rq.claim_id,
  rq.user_id,
  rq.user_display_name,
  rq.url,
  rq.title,
  rq.platform_id,
  p.name_cn AS platform_name,
  p.color AS platform_color,
  rq.required_reviews,
  rq.approve_count,
  rq.reject_count,
  (rq.required_reviews - rq.approve_count - rq.reject_count) AS remaining_reviews,
  rq.created_at
FROM review_queue rq
LEFT JOIN platforms p ON p.id = rq.platform_id
WHERE rq.status = 'pending'
ORDER BY rq.created_at ASC;

-- ================================================================
-- 存储过程: 注册新用户
-- ================================================================
DELIMITER //
CREATE PROCEDURE sp_register_user(
  IN p_id VARCHAR(64),
  IN p_username VARCHAR(50),
  IN p_email VARCHAR(255),
  IN p_password_hash VARCHAR(255),
  OUT p_result INT,
  OUT p_message VARCHAR(255)
)
BEGIN
  DECLARE v_exists INT DEFAULT 0;
  
  -- 检查邮箱是否已存在
  SELECT COUNT(*) INTO v_exists FROM users WHERE email = p_email;
  IF v_exists > 0 THEN
    SET p_result = -1;
    SET p_message = '邮箱已被注册';
  ELSE
    -- 检查用户名是否已存在
    SELECT COUNT(*) INTO v_exists FROM users WHERE username = p_username;
    IF v_exists > 0 THEN
      SET p_result = -2;
      SET p_message = '用户名已被使用';
    ELSE
      -- 插入新用户
      INSERT INTO users (id, username, display_name, email, password_hash, credits)
      VALUES (p_id, p_username, p_username, p_email, p_password_hash, 10);
      
      -- 记录初始积分
      INSERT INTO credits_log (user_id, change_amount, balance_after, change_type, description)
      VALUES (p_id, 10, 10, 'register', '新用户注册奖励');
      
      SET p_result = 1;
      SET p_message = '注册成功';
    END IF;
  END IF;
END //
DELIMITER ;

-- ================================================================
-- 存储过程: 记录主页访问并更新计数
-- ================================================================
DELIMITER //
CREATE PROCEDURE sp_record_profile_visit(
  IN p_profile_user_id VARCHAR(64),
  IN p_visitor_id VARCHAR(64),
  IN p_visitor_ip VARCHAR(45),
  IN p_visitor_ua VARCHAR(500)
)
BEGIN
  -- 记录访问详情
  INSERT INTO profile_visits (profile_user_id, visitor_id, visitor_ip, visitor_ua)
  VALUES (p_profile_user_id, p_visitor_id, p_visitor_ip, p_visitor_ua);
  
  -- 更新用户的访问计数
  UPDATE users SET profile_views = profile_views + 1 WHERE id = p_profile_user_id;
END //
DELIMITER ;

-- ================================================================
-- 存储过程: 提交审核结果
-- ================================================================
DELIMITER //
CREATE PROCEDURE sp_submit_review(
  IN p_review_id VARCHAR(64),
  IN p_reviewer_id VARCHAR(64),
  IN p_reviewer_name VARCHAR(100),
  IN p_result ENUM('approve', 'reject'),
  OUT p_status VARCHAR(20),
  OUT p_credits_change INT,
  OUT p_message VARCHAR(255)
)
BEGIN
  DECLARE v_review_status VARCHAR(20);
  DECLARE v_required INT;
  DECLARE v_approve_count INT;
  DECLARE v_reject_count INT;
  DECLARE v_already_reviewed INT DEFAULT 0;
  DECLARE v_owner_id VARCHAR(64);
  DECLARE v_reviewer_credits INT;
  
  -- 获取审核项目信息
  SELECT status, required_reviews, approve_count, reject_count, user_id 
  INTO v_review_status, v_required, v_approve_count, v_reject_count, v_owner_id
  FROM review_queue WHERE id = p_review_id;
  
  -- 检查是否可以审核
  IF v_review_status IS NULL THEN
    SET p_status = 'error';
    SET p_credits_change = 0;
    SET p_message = '审核项目不存在';
  ELSEIF v_review_status != 'pending' THEN
    SET p_status = 'error';
    SET p_credits_change = 0;
    SET p_message = '该项目已完成审核';
  ELSEIF v_owner_id = p_reviewer_id THEN
    SET p_status = 'error';
    SET p_credits_change = 0;
    SET p_message = '不能审核自己的链接';
  ELSE
    -- 检查是否已审核过
    SELECT COUNT(*) INTO v_already_reviewed 
    FROM review_records WHERE review_id = p_review_id AND reviewer_id = p_reviewer_id;
    
    IF v_already_reviewed > 0 THEN
      SET p_status = 'error';
      SET p_credits_change = 0;
      SET p_message = '您已审核过此项目';
    ELSE
      -- 添加审核记录
      INSERT INTO review_records (review_id, reviewer_id, reviewer_name, result)
      VALUES (p_review_id, p_reviewer_id, p_reviewer_name, p_result);
      
      -- 更新计数
      IF p_result = 'approve' THEN
        UPDATE review_queue SET approve_count = approve_count + 1 WHERE id = p_review_id;
        SET v_approve_count = v_approve_count + 1;
      ELSE
        UPDATE review_queue SET reject_count = reject_count + 1 WHERE id = p_review_id;
        SET v_reject_count = v_reject_count + 1;
      END IF;
      
      -- 检查是否达到审核要求
      IF v_approve_count + v_reject_count >= v_required THEN
        IF v_approve_count >= v_required THEN
          -- 全部通过
          UPDATE review_queue SET status = 'approved', completed_at = NOW() WHERE id = p_review_id;
          SET p_status = 'approved';
          SET p_credits_change = 1;
          SET p_message = '链接审核通过，获得1积分';
        ELSE
          -- 有拒绝票
          UPDATE review_queue SET status = 'rejected', completed_at = NOW() WHERE id = p_review_id;
          SET p_status = 'rejected';
          -- 根据投票结果判断
          IF p_result = 'reject' THEN
            SET p_credits_change = 1;
            SET p_message = '审核完成，判断正确，获得1积分';
          ELSE
            SET p_credits_change = -1;
            SET p_message = '审核完成，判断错误，扣除1积分';
          END IF;
        END IF;
        
        -- 更新审核者积分
        SELECT credits INTO v_reviewer_credits FROM users WHERE id = p_reviewer_id;
        UPDATE users SET credits = credits + p_credits_change WHERE id = p_reviewer_id;
        
        -- 记录积分变动
        INSERT INTO credits_log (user_id, change_amount, balance_after, change_type, related_id, description)
        VALUES (p_reviewer_id, p_credits_change, v_reviewer_credits + p_credits_change, 
          CASE WHEN p_credits_change > 0 THEN 'review_earn' ELSE 'review_penalty' END,
          p_review_id, p_message);
      ELSE
        SET p_status = 'pending';
        SET p_credits_change = 0;
        SET p_message = '审核已提交，等待其他审核者';
      END IF;
    END IF;
  END IF;
END //
DELIMITER ;

-- ================================================================
-- 索引优化建议 (根据实际查询情况调整)
-- ================================================================
-- 复合索引用于常见查询
CREATE INDEX idx_claims_user_status ON claims(user_id, status);
CREATE INDEX idx_claims_user_onchain ON claims(user_id, is_on_chain);
CREATE INDEX idx_review_status_created ON review_queue(status, created_at);

-- ================================================================
-- 完成
-- ================================================================
SELECT 'Chain-Record 数据库初始化完成!' AS message;
