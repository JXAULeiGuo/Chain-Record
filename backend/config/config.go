package config

import (
	"fmt"
	"os"
)

type Config struct {
	// Database (MySQL)
	DBHost     string
	DBPort     string
	DBUser     string
	DBPassword string
	DBName     string

	// Blockchain
	ChainID          string
	BesuRPCURL       string
	BesuWSURL        string
	Web3SignerURL    string
	ContractRegistry string // ContentClaimRegistry address
	ContractProfile  string // ProfileRegistry address
	ContractAccount  string // SocialAccountRegistry address

	// JWT
	JWTSecret string

	// Server
	Port        string
	Environment string
}

func LoadConfig() *Config {
	return &Config{
		// Database (MySQL)
		DBHost:     getEnv("DB_HOST", "127.0.0.1"),
		DBPort:     getEnv("DB_PORT", "3306"),
		DBUser:     getEnv("DB_USER", "root"),
		DBPassword: getEnv("DB_PASSWORD", "00000000"),
		DBName:     getEnv("DB_NAME", "chain_record"),

		// Blockchain
		ChainID:          getEnv("CHAIN_ID", "20260116"),
		BesuRPCURL:       getEnv("BESU_RPC_URL", "http://localhost:8545"),
		BesuWSURL:        getEnv("BESU_WS_URL", "ws://localhost:8546"),
		Web3SignerURL:    getEnv("WEB3SIGNER_URL", "http://localhost:9000"),
		ContractRegistry: getEnv("CONTRACT_REGISTRY", ""),
		ContractProfile:  getEnv("CONTRACT_PROFILE", ""),
		ContractAccount:  getEnv("CONTRACT_ACCOUNT", ""),

		// JWT
		JWTSecret: getEnv("JWT_SECRET", "linkchain-secret-key-2026"),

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

// GetMySQLDSN 获取 MySQL 连接字符串
func (c *Config) GetMySQLDSN() string {
	return fmt.Sprintf("%s:%s@tcp(%s:%s)/%s?charset=utf8mb4&parseTime=True&loc=Local",
		c.DBUser, c.DBPassword, c.DBHost, c.DBPort, c.DBName)
}
