package config

import (
	"database/sql"
	"fmt"
	"time"

	_ "github.com/go-sql-driver/mysql"
)

// DB 全局数据库连接
var DB *sql.DB

// InitDatabase 初始化 MySQL 数据库连接
func InitDatabase(cfg *Config) (*sql.DB, error) {
	dsn := cfg.GetMySQLDSN()

	db, err := sql.Open("mysql", dsn)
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
	db.SetConnMaxLifetime(5 * time.Minute)

	// 保存全局引用
	DB = db

	return db, nil
}

// GetDB 获取数据库连接
func GetDB() *sql.DB {
	return DB
}
