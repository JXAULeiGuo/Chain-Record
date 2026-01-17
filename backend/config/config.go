package config

import (
	"fmt"
	"os"
)

type Config struct {
	// Database
	DBHost     string
	DBPort     string
	DBUser     string
	DBPassword string
	DBName     string

	// Blockchain
	ChainID              string
	BesuRPCURL           string
	BesuWSURL            string
	Web3SignerURL        string
	ContractRegistry     string // ContentClaimRegistry address
	ContractProfile      string // ProfileRegistry address
	ContractAccount      string // SocialAccountRegistry address

	// JWT/OIDC
	OIDCIssuer   string
	OIDCClientID string
	JWKSetURL    string

	// Server
	Port      string
	Environment string
}

func LoadConfig() *Config {
	return &Config{
		// Database
		DBHost:     getEnv("DB_HOST", "localhost"),
		DBPort:     getEnv("DB_PORT", "5432"),
		DBUser:     getEnv("DB_USER", "linkchain"),
		DBPassword: getEnv("DB_PASSWORD", ""),
		DBName:     getEnv("DB_NAME", "linkchain_db"),

		// Blockchain
		ChainID:          getEnv("CHAIN_ID", "20260116"),
		BesuRPCURL:       getEnv("BESU_RPC_URL", "http://localhost:8545"),
		BesuWSURL:        getEnv("BESU_WS_URL", "ws://localhost:8546"),
		Web3SignerURL:    getEnv("WEB3SIGNER_URL", "http://localhost:9000"),
		ContractRegistry: getEnv("CONTRACT_REGISTRY", ""),
		ContractProfile:  getEnv("CONTRACT_PROFILE", ""),
		ContractAccount:  getEnv("CONTRACT_ACCOUNT", ""),

		// JWT/OIDC
		OIDCIssuer:   getEnv("OIDC_ISSUER", "http://localhost:8180/auth/realms/linkchain"),
		OIDCClientID: getEnv("OIDC_CLIENT_ID", "linkchain-api"),
		JWKSetURL:    getEnv("JWKS_URL", ""),

		// Server
		Port:        getEnv("PORT", "8080"),
		Environment: getEnv("ENVIRONMENT", "development"),
	}
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

func (c *Config) GetDatabaseURL() string {
	return fmt.Sprintf("postgres://%s:%s@%s:%s/%s?sslmode=disable",
		c.DBUser, c.DBPassword, c.DBHost, c.DBPort, c.DBName)
}
