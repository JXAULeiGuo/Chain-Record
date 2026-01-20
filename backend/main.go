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
		log.Printf("Warning: Failed to initialize database: %v", err)
		log.Printf("Server will start in mock mode (no database)")
	} else {
		defer db.Close()
		log.Println("Database connected successfully")

		// 初始化中间件
		middleware.InitMiddleware(db)

		// 初始化 handlers
		handlers.InitAuthHandlers(db)
		handlers.InitProfileHandlers(db)
		handlers.InitClaimHandlers(db)
		handlers.InitPlatformHandlers(db)
	}

	// 创建路由
	router := mux.NewRouter()

	// 应用路由级中间件（在路由匹配后执行）
	router.Use(middleware.LoggingMiddleware)
	router.Use(middleware.AuthMiddleware)

	// 注册 API 路由
	handlers.RegisterHealthRoutes(router)
	handlers.RegisterAuthRoutes(router)
	handlers.RegisterProfileRoutes(router)
	handlers.RegisterAccountRoutes(router)
	handlers.RegisterClaimRoutes(router)
	handlers.RegisterVerifyRoutes(router)
	handlers.RegisterReviewRoutes(router)
	handlers.RegisterAuditRoutes(router)
	handlers.RegisterPlatformRoutes(router)
	handlers.RegisterCreditsRoutes(router)

	// 启动服务器
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	addr := fmt.Sprintf(":%s", port)
	log.Printf("Starting LinkChain BaaS API server on %s", addr)
	log.Printf("Environment: %s", cfg.Environment)
	log.Printf("Database: %s@%s:%s/%s", cfg.DBUser, cfg.DBHost, cfg.DBPort, cfg.DBName)

	// 使用 CORS 中间件包装整个路由（在路由匹配之前执行）
	handler := middleware.CORSMiddleware(router)

	if err := http.ListenAndServe(addr, handler); err != nil {
		log.Fatalf("Server failed: %v", err)
	}
}
