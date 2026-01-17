package models

import "time"

// Tenant 租户模型
type Tenant struct {
	ID        int       `db:"id"`
	ExternalID string    `db:"external_id"`
	Name      string    `db:"name"`
	Status    string    `db:"status"`
	CreatedAt time.Time `db:"created_at"`
}

// User 用户模型
type User struct {
	ID          int       `db:"id"`
	ExternalID  string    `db:"external_id"`
	TenantID    int       `db:"tenant_id"`
	KeycloakSub string    `db:"keycloak_sub"`
	DisplayName string    `db:"display_name"`
	ChainAddress string   `db:"chain_address"`
	CreatedAt   time.Time `db:"created_at"`
}

// Profile 个人资料模型
type Profile struct {
	ID         int       `db:"id"`
	UserID     int       `db:"user_id"`
	PublicSlug string    `db:"public_slug"`
	Bio        string    `db:"bio"`
	AvatarURL  string    `db:"avatar_url"`
	Metadata   string    `db:"metadata_json"`
	Visibility string    `db:"visibility"`
	CreatedAt  time.Time `db:"created_at"`
	UpdatedAt  time.Time `db:"updated_at"`
}

// SocialAccount 社交账号模型
type SocialAccount struct {
	ID          int       `db:"id"`
	ExternalID  string    `db:"external_id"`
	UserID      int       `db:"user_id"`
	Platform    string    `db:"platform"`
	Handle      string    `db:"handle"`
	AccountURL  string    `db:"account_url"`
	VerifyLevel string    `db:"verify_level"`
	ProofHash   string    `db:"verify_proof_hash"`
	VerifiedAt  *time.Time `db:"verified_at"`
	ExpiresAt   *time.Time `db:"expires_at"`
	CreatedAt   time.Time `db:"created_at"`
}

// Claim 声明模型
type Claim struct {
	ID            int       `db:"id"`
	ExternalID    string    `db:"external_id"`
	UserID        int       `db:"user_id"`
	Platform      string    `db:"platform"`
	AccountID     *int      `db:"account_id"`
	CanonicalURL  string    `db:"canonical_url"`
	URLHash       string    `db:"url_hash"`
	ContentHash   *string   `db:"content_hash"`
	Status        string    `db:"status"`
	TxHash        *string   `db:"tx_hash"`
	BlockNumber   *int64    `db:"block_number"`
	ChainTimestamp *int64   `db:"chain_timestamp"`
	CreatedAt     time.Time `db:"created_at"`
}

// ClaimCertificate 声明证书模型
type ClaimCertificate struct {
	ID        int       `db:"id"`
	ClaimID   int       `db:"claim_id"`
	Type      string    `db:"type"`
	ObjectURI string    `db:"object_uri"`
	Checksum  string    `db:"checksum"`
	CreatedAt time.Time `db:"created_at"`
}

// AuditLog 审计日志模型
type AuditLog struct {
	ID        int       `db:"id"`
	TenantID  int       `db:"tenant_id"`
	ActorSub  string    `db:"actor_sub"`
	Action    string    `db:"action"`
	TargetType string   `db:"target_type"`
	TargetID  string    `db:"target_id"`
	RequestHash string  `db:"request_hash"`
	IPAddress string    `db:"ip_address"`
	UserAgent string    `db:"user_agent"`
	CreatedAt time.Time `db:"created_at"`
}
