package models

import (
	"database/sql"
	"time"
)

// User 用户模型
type User struct {
	ID                 string         `json:"id" db:"id"`
	Username           string         `json:"username" db:"username"`
	DisplayName        sql.NullString `json:"displayName" db:"display_name"`
	Email              string         `json:"email" db:"email"`
	PasswordHash       string         `json:"-" db:"password_hash"`
	Bio                sql.NullString `json:"bio" db:"bio"`
	Avatar             sql.NullString `json:"avatar" db:"avatar"`
	ThemeID            string         `json:"themeId" db:"theme_id"`
	Credits            int            `json:"credits" db:"credits"`
	ProfileViews       int            `json:"profileViews" db:"profile_views"`
	OnboardingComplete bool           `json:"onboardingComplete" db:"onboarding_complete"`
	Status             int            `json:"status" db:"status"`
	CreatedAt          time.Time      `json:"createdAt" db:"created_at"`
	UpdatedAt          time.Time      `json:"updatedAt" db:"updated_at"`
	LastLoginAt        sql.NullTime   `json:"lastLoginAt" db:"last_login_at"`
}

// UserResponse 用户响应（不包含敏感信息）
type UserResponse struct {
	ID                 string  `json:"id"`
	Username           string  `json:"username"`
	DisplayName        string  `json:"displayName"`
	Email              string  `json:"email"`
	Bio                string  `json:"bio"`
	Avatar             string  `json:"avatar"`
	ThemeID            string  `json:"themeId"`
	Credits            int     `json:"credits"`
	ProfileViews       int     `json:"profileViews"`
	OnboardingComplete bool    `json:"onboardingComplete"`
	CreatedAt          string  `json:"createdAt"`
}

// ToResponse 转换为响应
func (u *User) ToResponse() UserResponse {
	displayName := ""
	if u.DisplayName.Valid {
		displayName = u.DisplayName.String
	}
	bio := ""
	if u.Bio.Valid {
		bio = u.Bio.String
	}
	avatar := ""
	if u.Avatar.Valid {
		avatar = u.Avatar.String
	}
	
	return UserResponse{
		ID:                 u.ID,
		Username:           u.Username,
		DisplayName:        displayName,
		Email:              u.Email,
		Bio:                bio,
		Avatar:             avatar,
		ThemeID:            u.ThemeID,
		Credits:            u.Credits,
		ProfileViews:       u.ProfileViews,
		OnboardingComplete: u.OnboardingComplete,
		CreatedAt:          u.CreatedAt.Format(time.RFC3339),
	}
}

// SocialAccount 社交账号模型
type SocialAccount struct {
	ID               string         `json:"id" db:"id"`
	UserID           string         `json:"userId" db:"user_id"`
	PlatformID       string         `json:"platformId" db:"platform_id"`
	PlatformURL      string         `json:"platformUrl" db:"platform_url"`
	PlatformUsername sql.NullString `json:"platformUsername" db:"platform_username"`
	IsVerified       bool           `json:"isVerified" db:"is_verified"`
	VerifiedAt       sql.NullTime   `json:"verifiedAt" db:"verified_at"`
	DisplayOrder     int            `json:"displayOrder" db:"display_order"`
	CreatedAt        time.Time      `json:"createdAt" db:"created_at"`
	UpdatedAt        time.Time      `json:"updatedAt" db:"updated_at"`
}

// Claim 链接声明模型
type Claim struct {
	ID          string         `json:"id" db:"id"`
	UserID      string         `json:"userId" db:"user_id"`
	Title       sql.NullString `json:"title" db:"title"`
	URL         string         `json:"url" db:"url"`
	URLHash     string         `json:"urlHash" db:"url_hash"`
	ContentHash sql.NullString `json:"contentHash" db:"content_hash"`
	PlatformID  string         `json:"platformId" db:"platform_id"`
	IsOnChain   bool           `json:"isOnChain" db:"is_on_chain"`
	TxHash      sql.NullString `json:"txHash" db:"tx_hash"`
	ChainID     sql.NullInt64  `json:"chainId" db:"chain_id"`
	BlockNumber sql.NullInt64  `json:"blockNumber" db:"block_number"`
	IsVerified  bool           `json:"isVerified" db:"is_verified"`
	VerifiedAt  sql.NullTime   `json:"verifiedAt" db:"verified_at"`
	Status      int            `json:"status" db:"status"`
	CreatedAt   time.Time      `json:"createdAt" db:"created_at"`
	UpdatedAt   time.Time      `json:"updatedAt" db:"updated_at"`
}

// ClaimResponse 声明响应
type ClaimResponse struct {
	ID          string `json:"id"`
	UserID      string `json:"userId"`
	Title       string `json:"title"`
	URL         string `json:"url"`
	URLHash     string `json:"urlHash"`
	ContentHash string `json:"contentHash"`
	PlatformID  string `json:"platformId"`
	IsOnChain   bool   `json:"isOnChain"`
	TxHash      string `json:"txHash"`
	IsVerified  bool   `json:"isVerified"`
	Status      int    `json:"status"`
	CreatedAt   string `json:"createdAt"`
}

// ToResponse 转换为响应
func (c *Claim) ToResponse() ClaimResponse {
	title := ""
	if c.Title.Valid {
		title = c.Title.String
	}
	contentHash := ""
	if c.ContentHash.Valid {
		contentHash = c.ContentHash.String
	}
	txHash := ""
	if c.TxHash.Valid {
		txHash = c.TxHash.String
	}
	
	return ClaimResponse{
		ID:          c.ID,
		UserID:      c.UserID,
		Title:       title,
		URL:         c.URL,
		URLHash:     c.URLHash,
		ContentHash: contentHash,
		PlatformID:  c.PlatformID,
		IsOnChain:   c.IsOnChain,
		TxHash:      txHash,
		IsVerified:  c.IsVerified,
		Status:      c.Status,
		CreatedAt:   c.CreatedAt.Format(time.RFC3339),
	}
}

// ReviewQueue 审核队列模型
type ReviewQueue struct {
	ID              string         `json:"id" db:"id"`
	ClaimID         string         `json:"claimId" db:"claim_id"`
	UserID          string         `json:"userId" db:"user_id"`
	UserDisplayName sql.NullString `json:"userDisplayName" db:"user_display_name"`
	URL             string         `json:"url" db:"url"`
	Title           sql.NullString `json:"title" db:"title"`
	PlatformID      sql.NullString `json:"platformId" db:"platform_id"`
	Status          string         `json:"status" db:"status"` // pending, approved, rejected
	RequiredReviews int            `json:"requiredReviews" db:"required_reviews"`
	ApproveCount    int            `json:"approveCount" db:"approve_count"`
	RejectCount     int            `json:"rejectCount" db:"reject_count"`
	CreatedAt       time.Time      `json:"createdAt" db:"created_at"`
	CompletedAt     sql.NullTime   `json:"completedAt" db:"completed_at"`
}

// ReviewRecord 审核记录模型
type ReviewRecord struct {
	ID            int64          `json:"id" db:"id"`
	ReviewID      string         `json:"reviewId" db:"review_id"`
	ReviewerID    string         `json:"reviewerId" db:"reviewer_id"`
	ReviewerName  sql.NullString `json:"reviewerName" db:"reviewer_name"`
	Result        string         `json:"result" db:"result"` // approve, reject
	Comment       sql.NullString `json:"comment" db:"comment"`
	CreditsChange int            `json:"creditsChange" db:"credits_change"`
	ReviewedAt    time.Time      `json:"reviewedAt" db:"reviewed_at"`
}

// CreditsLog 积分流水模型
type CreditsLog struct {
	ID           int64          `json:"id" db:"id"`
	UserID       string         `json:"userId" db:"user_id"`
	ChangeAmount int            `json:"changeAmount" db:"change_amount"`
	BalanceAfter int            `json:"balanceAfter" db:"balance_after"`
	ChangeType   string         `json:"changeType" db:"change_type"` // register, review_earn, review_penalty, chain_cost, admin_adjust
	RelatedID    sql.NullString `json:"relatedId" db:"related_id"`
	Description  sql.NullString `json:"description" db:"description"`
	CreatedAt    time.Time      `json:"createdAt" db:"created_at"`
}

// ProfileVisit 访问记录模型
type ProfileVisit struct {
	ID            int64          `json:"id" db:"id"`
	ProfileUserID string         `json:"profileUserId" db:"profile_user_id"`
	VisitorID     sql.NullString `json:"visitorId" db:"visitor_id"`
	VisitorIP     sql.NullString `json:"visitorIp" db:"visitor_ip"`
	VisitorUA     sql.NullString `json:"visitorUa" db:"visitor_ua"`
	Referer       sql.NullString `json:"referer" db:"referer"`
	VisitedAt     time.Time      `json:"visitedAt" db:"visited_at"`
}

// UserSession 用户会话模型
type UserSession struct {
	ID         string         `json:"id" db:"id"`
	UserID     string         `json:"userId" db:"user_id"`
	DeviceInfo sql.NullString `json:"deviceInfo" db:"device_info"`
	IPAddress  sql.NullString `json:"ipAddress" db:"ip_address"`
	ExpiresAt  time.Time      `json:"expiresAt" db:"expires_at"`
	CreatedAt  time.Time      `json:"createdAt" db:"created_at"`
}

// Platform 平台配置模型
type Platform struct {
	ID           string         `json:"id" db:"id"`
	Name         string         `json:"name" db:"name"`
	NameCN       string         `json:"nameCn" db:"name_cn"`
	Icon         sql.NullString `json:"icon" db:"icon"`
	Color        string         `json:"color" db:"color"`
	URLPattern   sql.NullString `json:"urlPattern" db:"url_pattern"`
	Placeholder  sql.NullString `json:"placeholder" db:"placeholder"`
	DisplayOrder int            `json:"displayOrder" db:"display_order"`
	IsActive     bool           `json:"isActive" db:"is_active"`
	CreatedAt    time.Time      `json:"createdAt" db:"created_at"`
}

// ======== 请求/响应结构 ========

// RegisterRequest 注册请求
type RegisterRequest struct {
	Username    string `json:"username"`
	Email       string `json:"email"`
	Password    string `json:"password"`
	DisplayName string `json:"displayName"`
}

// LoginRequest 登录请求
type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

// AuthResponse 认证响应
type AuthResponse struct {
	Token string       `json:"token"`
	User  UserResponse `json:"user"`
}

// CreateClaimRequest 创建声明请求
type CreateClaimRequest struct {
	URL        string `json:"url"`
	Title      string `json:"title"`
	PlatformID string `json:"platformId"`
}

// CreateAccountRequest 创建账号请求
type CreateAccountRequest struct {
	PlatformID       string `json:"platformId"`
	PlatformURL      string `json:"platformUrl"`
	PlatformUsername string `json:"platformUsername"`
}

// UpdateProfileRequest 更新资料请求
type UpdateProfileRequest struct {
	DisplayName string `json:"displayName"`
	Bio         string `json:"bio"`
	Avatar      string `json:"avatar"`
	ThemeID     string `json:"themeId"`
}

// SubmitReviewRequest 提交审核请求
type SubmitReviewRequest struct {
	ReviewID string `json:"reviewId"`
	Result   string `json:"result"` // approve, reject
	Comment  string `json:"comment"`
}

// APIResponse 通用 API 响应
type APIResponse struct {
	Success bool        `json:"success"`
	Data    interface{} `json:"data,omitempty"`
	Error   string      `json:"error,omitempty"`
	Message string      `json:"message,omitempty"`
}
