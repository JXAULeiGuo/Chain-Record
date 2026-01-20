# Chain-Record 数据库设计文档

## 数据库连接信息

```properties
validationQuery=SELECT 1
jdbc_url=jdbc:mysql://127.0.0.1:3306/chain_record?useUnicode=true&characterEncoding=UTF-8&tinyInt1isBit=false
jdbc_username=root
jdbc_password=00000000
```

## ER 图

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              Chain-Record 数据库架构                                  │
└─────────────────────────────────────────────────────────────────────────────────────┘

                                    ┌──────────────┐
                                    │   platforms  │
                                    ├──────────────┤
                                    │ id (PK)      │
                                    │ name         │
                                    │ name_cn      │
                                    │ icon         │
                                    │ color        │
                                    │ url_pattern  │
                                    └──────────────┘
                                           │
            ┌──────────────────────────────┼──────────────────────────────┐
            │                              │                              │
            ▼                              ▼                              ▼
┌───────────────────┐          ┌───────────────────┐          ┌───────────────────┐
│  social_accounts  │          │      claims       │          │   review_queue    │
├───────────────────┤          ├───────────────────┤          ├───────────────────┤
│ id (PK)           │          │ id (PK)           │          │ id (PK)           │
│ user_id (FK)──────┼──┐       │ user_id (FK)──────┼──┐       │ claim_id (FK)─────┼───┐
│ platform_id       │  │       │ platform_id       │  │       │ user_id (FK)──────┼─┐ │
│ platform_url      │  │       │ title             │  │       │ platform_id       │ │ │
│ is_verified       │  │       │ url               │  │       │ status            │ │ │
│ created_at        │  │       │ url_hash          │  │       │ required_reviews  │ │ │
└───────────────────┘  │       │ is_on_chain       │  │       │ approve_count     │ │ │
                       │       │ tx_hash           │  │       │ reject_count      │ │ │
                       │       │ is_verified       │  │       └───────────────────┘ │ │
                       │       │ created_at        │  │                 │           │ │
                       │       └───────────────────┘  │                 │           │ │
                       │                    │         │                 ▼           │ │
                       │                    │         │     ┌───────────────────┐   │ │
                       │                    │         │     │  review_records   │   │ │
                       │                    │         │     ├───────────────────┤   │ │
                       │                    │         │     │ id (PK)           │   │ │
                       │                    │         │     │ review_id (FK)────┼───┘ │
                       │                    │         │     │ reviewer_id (FK)──┼─────┼─┐
                       │                    │         │     │ result            │     │ │
                       │                    │         │     │ credits_change    │     │ │
                       │                    │         │     │ reviewed_at       │     │ │
                       │                    │         │     └───────────────────┘     │ │
                       │                    │         │                               │ │
                       ▼                    ▼         ▼                               │ │
                    ┌─────────────────────────────────────────────────────────────┐   │ │
                    │                         users                               │   │ │
                    ├─────────────────────────────────────────────────────────────┤   │ │
                    │ id (PK)             │ bio                  │ profile_views  │   │ │
                    │ username (UK)       │ avatar               │ status         │◄──┘ │
                    │ display_name        │ theme_id             │ created_at     │     │
                    │ email (UK)          │ credits              │ updated_at     │◄────┘
                    │ password_hash       │ onboarding_complete  │ last_login_at  │
                    └─────────────────────────────────────────────────────────────┘
                              │                        │                │
                              ▼                        ▼                ▼
                    ┌──────────────────┐    ┌──────────────────┐   ┌──────────────────┐
                    │  user_sessions   │    │   credits_log    │   │  profile_visits  │
                    ├──────────────────┤    ├──────────────────┤   ├──────────────────┤
                    │ id (PK)          │    │ id (PK)          │   │ id (PK)          │
                    │ user_id (FK)     │    │ user_id (FK)     │   │ profile_user_id  │
                    │ device_info      │    │ change_amount    │   │ visitor_id (FK)  │
                    │ ip_address       │    │ balance_after    │   │ visitor_ip       │
                    │ expires_at       │    │ change_type      │   │ visitor_ua       │
                    │ created_at       │    │ related_id       │   │ visited_at       │
                    └──────────────────┘    │ description      │   └──────────────────┘
                                            │ created_at       │
                                            └──────────────────┘
```

## 表结构说明

### 1. users (用户表)
核心用户信息表，存储用户的基本资料、认证信息和统计数据。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | VARCHAR(64) | 主键，用户唯一标识 |
| username | VARCHAR(50) | 用户名，唯一 |
| display_name | VARCHAR(100) | 显示名称 |
| email | VARCHAR(255) | 邮箱，唯一 |
| password_hash | VARCHAR(255) | 密码哈希 |
| bio | TEXT | 个人简介 |
| avatar | VARCHAR(500) | 头像URL |
| theme_id | VARCHAR(50) | 主题ID |
| credits | INT | 积分余额，默认10 |
| profile_views | INT | 主页访问次数 |
| onboarding_complete | TINYINT | 是否完成引导 |
| status | TINYINT | 状态：0禁用，1正常 |
| created_at | DATETIME | 注册时间 |
| updated_at | DATETIME | 更新时间 |
| last_login_at | DATETIME | 最后登录时间 |

### 2. social_accounts (社交账号表)
存储用户绑定的各社交平台账号。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | VARCHAR(64) | 主键 |
| user_id | VARCHAR(64) | 所属用户ID (FK) |
| platform_id | VARCHAR(50) | 平台标识 |
| platform_url | VARCHAR(500) | 平台链接 |
| platform_username | VARCHAR(100) | 平台用户名 |
| is_verified | TINYINT | 是否已验证 |
| verified_at | DATETIME | 验证时间 |
| display_order | INT | 显示顺序 |
| created_at | DATETIME | 创建时间 |

### 3. claims (链接声明表)
存储用户声明的链接所有权，支持区块链上链。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | VARCHAR(64) | 主键 |
| user_id | VARCHAR(64) | 所属用户ID (FK) |
| title | VARCHAR(255) | 链接标题 |
| url | VARCHAR(1000) | 链接地址 |
| url_hash | VARCHAR(64) | URL哈希值 |
| content_hash | VARCHAR(64) | 内容哈希值 |
| platform_id | VARCHAR(50) | 平台标识 |
| is_on_chain | TINYINT | 是否已上链 |
| tx_hash | VARCHAR(128) | 区块链交易哈希 |
| chain_id | INT | 区块链ID |
| block_number | BIGINT | 区块编号 |
| is_verified | TINYINT | 是否已验证 |
| status | TINYINT | 状态：0删除，1正常，2审核中 |
| created_at | DATETIME | 创建时间 |

### 4. review_queue (审核队列表)
存储待审核的链接。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | VARCHAR(64) | 主键 |
| claim_id | VARCHAR(64) | 关联声明ID (FK) |
| user_id | VARCHAR(64) | 发布者ID (FK) |
| user_display_name | VARCHAR(100) | 发布者显示名 |
| url | VARCHAR(1000) | 待审核链接 |
| title | VARCHAR(255) | 链接标题 |
| platform_id | VARCHAR(50) | 平台标识 |
| status | ENUM | pending/approved/rejected |
| required_reviews | INT | 需要的审核人数，默认3 |
| approve_count | INT | 通过票数 |
| reject_count | INT | 拒绝票数 |
| created_at | DATETIME | 创建时间 |
| completed_at | DATETIME | 审核完成时间 |

### 5. review_records (审核记录表)
存储每次审核的详细记录。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | BIGINT | 主键，自增 |
| review_id | VARCHAR(64) | 审核项ID (FK) |
| reviewer_id | VARCHAR(64) | 审核者ID (FK) |
| reviewer_name | VARCHAR(100) | 审核者显示名 |
| result | ENUM | approve/reject |
| comment | TEXT | 审核备注 |
| credits_change | INT | 积分变动 |
| reviewed_at | DATETIME | 审核时间 |

### 6. credits_log (积分流水表)
记录用户积分变动历史。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | BIGINT | 主键，自增 |
| user_id | VARCHAR(64) | 用户ID (FK) |
| change_amount | INT | 变动金额 |
| balance_after | INT | 变动后余额 |
| change_type | ENUM | register/review_earn/review_penalty/chain_cost/admin_adjust |
| related_id | VARCHAR(64) | 关联ID |
| description | VARCHAR(255) | 变动说明 |
| created_at | DATETIME | 创建时间 |

### 7. profile_visits (访问记录表)
记录用户主页的访问情况。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | BIGINT | 主键，自增 |
| profile_user_id | VARCHAR(64) | 被访问的用户ID (FK) |
| visitor_id | VARCHAR(64) | 访问者ID (可空) |
| visitor_ip | VARCHAR(45) | 访问者IP |
| visitor_ua | VARCHAR(500) | User-Agent |
| referer | VARCHAR(500) | 来源页面 |
| visited_at | DATETIME | 访问时间 |

### 8. user_sessions (会话表)
管理用户登录会话。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | VARCHAR(128) | 主键，Token |
| user_id | VARCHAR(64) | 用户ID (FK) |
| device_info | VARCHAR(255) | 设备信息 |
| ip_address | VARCHAR(45) | IP地址 |
| expires_at | DATETIME | 过期时间 |
| created_at | DATETIME | 创建时间 |

### 9. platforms (平台配置表)
支持的社交平台配置。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | VARCHAR(50) | 主键，平台标识 |
| name | VARCHAR(100) | 平台英文名 |
| name_cn | VARCHAR(100) | 平台中文名 |
| icon | VARCHAR(50) | 图标标识 |
| color | VARCHAR(20) | 主题色 |
| url_pattern | VARCHAR(255) | URL匹配模式 |
| placeholder | VARCHAR(255) | 输入框占位文本 |
| display_order | INT | 显示顺序 |
| is_active | TINYINT | 是否启用 |

## 核心业务流程

### 1. 用户注册流程
```sql
CALL sp_register_user('user_xxx', 'username', 'email@example.com', 'hash', @result, @msg);
```
- 自动分配10积分
- 记录积分流水

### 2. 主页访问统计
```sql
CALL sp_record_profile_visit('user_xxx', 'visitor_id', '127.0.0.1', 'Mozilla/5.0...');
```
- 记录访问详情
- 自动更新 `users.profile_views` 计数

### 3. 审核流程
```sql
CALL sp_submit_review('rev_xxx', 'reviewer_id', 'Reviewer Name', 'approve', @status, @credits, @msg);
```
- 自动计票
- 达到3票后判定结果
- 自动结算积分

## 初始化数据库

```bash
# 登录 MySQL
mysql -u root -p

# 执行建表脚本
source /path/to/Chain-Record/database/schema.sql
```

## 注意事项

1. **字符集**: 使用 `utf8mb4` 支持表情符号
2. **外键约束**: 所有关联使用 `ON DELETE CASCADE` 级联删除
3. **索引优化**: 根据实际查询情况调整复合索引
4. **敏感数据**: 密码使用 bcrypt 哈希存储，不存明文
