package main

import (
	"fmt"
	"log"
	"net/http"
	"os"

	"github.com/gorilla/mux"
	"github.com/joho/godotenv"
	"linkchain-baas/config"
	"linkchain-baas/handlers"
	"linkchain-baas/middleware"
)

func main() {
	// 加载环境变量
	if err := godotenv.Load(); err != nil {
		log.Printf("Warning: .env file not found: %v", err)
	}

	// 加载配置
	cfg := config.LoadConfig()

	// 初始化数据库
	db, err := config.InitDatabase(cfg)
	if err != nil {
		log.Fatalf("Failed to initialize database: %v", err)
	}
	defer db.Close()

	// 创建路由
	router := mux.NewRouter()

	// 应用中间件
	router.Use(middleware.LoggingMiddleware)
	router.Use(middleware.CORSMiddleware)
	router.Use(middleware.AuthMiddleware)

	// 注册 API 路由
	handlers.RegisterHealthRoutes(router)
	handlers.RegisterProfileRoutes(router)
	handlers.RegisterAccountRoutes(router)
	handlers.RegisterClaimRoutes(router)
	handlers.RegisterVerifyRoutes(router)
	handlers.RegisterAuditRoutes(router)

	// 启动服务器
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	addr := fmt.Sprintf(":%s", port)
	log.Printf("Starting LinkChain BaaS API server on %s", addr)

	if err := http.ListenAndServe(addr, router); err != nil {
		log.Fatalf("Server failed: %v", err)
	}
}
