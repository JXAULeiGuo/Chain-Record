package config

import (
	"database/sql"
	"fmt"
	_ "github.com/lib/pq"
)

func InitDatabase(cfg *Config) (*sql.DB, error) {
	dsn := cfg.GetDatabaseURL()
	db, err := sql.Open("postgres", dsn)
	if err != nil {
		return nil, fmt.Errorf("failed to open database: %w", err)
	}

	// 测试连接
	if err := db.Ping(); err != nil {
		return nil, fmt.Errorf("failed to ping database: %w", err)
	}

	// 配置连接池
	db.SetMaxOpenConns(25)
	db.SetMaxIdleConns(5)

	// 运行迁移
	if err := runMigrations(db); err != nil {
		return nil, fmt.Errorf("failed to run migrations: %w", err)
	}

	return db, nil
}

func runMigrations(db *sql.DB) error {
	// TODO: 实现数据库迁移逻辑
	// 创建表结构
	schema := `
	-- Tenants
	CREATE TABLE IF NOT EXISTS tenants (
		id SERIAL PRIMARY KEY,
		external_id UUID UNIQUE NOT NULL,
		name VARCHAR(255) NOT NULL,
		status VARCHAR(50) DEFAULT 'active',
		created_at TIMESTAMP DEFAULT NOW()
	);

	-- Users
	CREATE TABLE IF NOT EXISTS users (
		id SERIAL PRIMARY KEY,
		external_id UUID UNIQUE NOT NULL,
		tenant_id INTEGER NOT NULL REFERENCES tenants(id),
		keycloak_sub VARCHAR(255) NOT NULL,
		display_name VARCHAR(255),
		chain_address VARCHAR(255),
		created_at TIMESTAMP DEFAULT NOW()
	);

	-- Profiles
	CREATE TABLE IF NOT EXISTS profiles (
		id SERIAL PRIMARY KEY,
		user_id INTEGER NOT NULL REFERENCES users(id),
		public_slug VARCHAR(255) UNIQUE,
		bio TEXT,
		avatar_url TEXT,
		metadata_json JSONB,
		visibility VARCHAR(50) DEFAULT 'private',
		created_at TIMESTAMP DEFAULT NOW(),
		updated_at TIMESTAMP DEFAULT NOW()
	);

	-- Social Accounts
	CREATE TABLE IF NOT EXISTS social_accounts (
		id SERIAL PRIMARY KEY,
		external_id UUID UNIQUE NOT NULL,
		user_id INTEGER NOT NULL REFERENCES users(id),
		platform VARCHAR(50) NOT NULL,
		handle VARCHAR(255) NOT NULL,
		account_url VARCHAR(2048),
		verify_level VARCHAR(50) DEFAULT 'unverified',
		verify_proof_hash VARCHAR(255),
		verified_at TIMESTAMP,
		expires_at TIMESTAMP,
		created_at TIMESTAMP DEFAULT NOW()
	);

	-- Claims
	CREATE TABLE IF NOT EXISTS claims (
		id SERIAL PRIMARY KEY,
		external_id UUID UNIQUE NOT NULL,
		user_id INTEGER NOT NULL REFERENCES users(id),
		platform VARCHAR(50),
		account_id INTEGER REFERENCES social_accounts(id),
		canonical_url TEXT NOT NULL,
		url_hash VARCHAR(255) NOT NULL,
		content_hash VARCHAR(255),
		status VARCHAR(50) DEFAULT 'pending',
		tx_hash VARCHAR(255),
		block_number BIGINT,
		chain_timestamp BIGINT,
		created_at TIMESTAMP DEFAULT NOW()
	);

	-- Claim Certificates
	CREATE TABLE IF NOT EXISTS claim_certificates (
		id SERIAL PRIMARY KEY,
		claim_id INTEGER NOT NULL REFERENCES claims(id),
		type VARCHAR(50),
		object_uri TEXT,
		checksum VARCHAR(255),
		created_at TIMESTAMP DEFAULT NOW()
	);

	-- Audit Logs
	CREATE TABLE IF NOT EXISTS audit_logs (
		id SERIAL PRIMARY KEY,
		tenant_id INTEGER NOT NULL REFERENCES tenants(id),
		actor_sub VARCHAR(255),
		action VARCHAR(100) NOT NULL,
		target_type VARCHAR(100),
		target_id VARCHAR(255),
		request_hash VARCHAR(255),
		ip_address VARCHAR(50),
		user_agent TEXT,
		created_at TIMESTAMP DEFAULT NOW()
	);

	-- 创建索引
	CREATE INDEX IF NOT EXISTS idx_users_tenant_id ON users(tenant_id);
	CREATE INDEX IF NOT EXISTS idx_users_keycloak_sub ON users(keycloak_sub);
	CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(user_id);
	CREATE INDEX IF NOT EXISTS idx_profiles_public_slug ON profiles(public_slug);
	CREATE INDEX IF NOT EXISTS idx_social_accounts_user_id ON social_accounts(user_id);
	CREATE INDEX IF NOT EXISTS idx_social_accounts_platform ON social_accounts(platform);
	CREATE INDEX IF NOT EXISTS idx_claims_user_id ON claims(user_id);
	CREATE INDEX IF NOT EXISTS idx_claims_url_hash ON claims(url_hash);
	CREATE INDEX IF NOT EXISTS idx_claims_tx_hash ON claims(tx_hash);
	CREATE INDEX IF NOT EXISTS idx_claims_status ON claims(status);
	CREATE INDEX IF NOT EXISTS idx_audit_logs_tenant_id ON audit_logs(tenant_id);
	CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);
	`

	if _, err := db.Exec(schema); err != nil {
		return fmt.Errorf("failed to create schema: %w", err)
	}

	return nil
}
