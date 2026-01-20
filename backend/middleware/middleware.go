package middleware

import (
	"context"
	"database/sql"
	"net/http"
	"strings"
	"time"

	"github.com/sirupsen/logrus"
	"linkchain-baas/repository"
)

var log = logrus.New()
var sessionRepo *repository.SessionRepository

// InitMiddleware 初始化中间件
func InitMiddleware(db *sql.DB) {
	sessionRepo = repository.NewSessionRepository(db)
}

// LoggingMiddleware 记录所有请求
func LoggingMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()

		// 记录请求信息
		log.WithFields(logrus.Fields{
			"method": r.Method,
			"path":   r.RequestURI,
			"ip":     r.RemoteAddr,
		}).Info("Request received")

		next.ServeHTTP(w, r)

		// 记录处理时间
		duration := time.Since(start)
		log.WithFields(logrus.Fields{
			"method":   r.Method,
			"path":     r.RequestURI,
			"duration": duration.Milliseconds(),
		}).Info("Request completed")
	})
}

// CORSMiddleware 处理 CORS
func CORSMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		origin := r.Header.Get("Origin")
		if origin == "" {
			origin = "*"
		}
		
		w.Header().Set("Access-Control-Allow-Origin", origin)
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, PATCH")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With")
		w.Header().Set("Access-Control-Allow-Credentials", "true")
		w.Header().Set("Access-Control-Max-Age", "86400")

		// 对于 OPTIONS 预检请求，直接返回 200，不传递给路由
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusOK)
			return
		}

		next.ServeHTTP(w, r)
	})
}

// AuthMiddleware 验证 token 并注入用户信息
func AuthMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// OPTIONS 请求不需要认证（已由 CORS 中间件处理）
		if r.Method == http.MethodOptions {
			next.ServeHTTP(w, r)
			return
		}

		// 排除不需要认证的路由
		if shouldSkipAuth(r.URL.Path, r.Method) {
			next.ServeHTTP(w, r)
			return
		}

		// 从 Authorization header 中提取 token
		authHeader := r.Header.Get("Authorization")
		if authHeader == "" {
			// 允许匿名访问某些路由
			if shouldAllowAnonymous(r.URL.Path) {
				next.ServeHTTP(w, r)
				return
			}
			http.Error(w, `{"success":false,"error":"未登录"}`, http.StatusUnauthorized)
			return
		}

		// 验证 Bearer token 格式
		parts := strings.SplitN(authHeader, " ", 2)
		if len(parts) != 2 || parts[0] != "Bearer" {
			http.Error(w, `{"success":false,"error":"无效的认证格式"}`, http.StatusUnauthorized)
			return
		}

		token := parts[1]

		// 验证 token 并获取用户 ID
		userID, err := validateToken(token)
		if err != nil || userID == "" {
			http.Error(w, `{"success":false,"error":"无效的登录状态"}`, http.StatusUnauthorized)
			return
		}

		// 将用户 ID 注入 context
		ctx := context.WithValue(r.Context(), "userID", userID)
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

// shouldSkipAuth 检查是否跳过认证
func shouldSkipAuth(path string, method string) bool {
	// 不需要认证的路由
	skipPaths := []string{
		"/",
		"/health",
		"/api/v1/health",
		"/api/v1/auth/register",
		"/api/v1/auth/login",
		"/api/v1/platforms",
	}

	for _, skipPath := range skipPaths {
		if path == skipPath {
			return true
		}
	}

	// 公开 profile 页面 (GET)
	if method == http.MethodGet && strings.HasPrefix(path, "/api/v1/profiles/") && !strings.Contains(path, "/me") {
		return true
	}

	// 公开验证接口
	if strings.HasPrefix(path, "/api/v1/verify") {
		return true
	}

	return false
}

// shouldAllowAnonymous 检查是否允许匿名访问
func shouldAllowAnonymous(path string) bool {
	// 允许匿名但可选认证的路由
	anonymousPaths := []string{
		"/api/v1/profiles/",
	}

	for _, anonPath := range anonymousPaths {
		if strings.HasPrefix(path, anonPath) {
			return true
		}
	}

	return false
}

// validateToken 验证 token 并返回用户 ID
func validateToken(token string) (string, error) {
	if sessionRepo == nil {
		return "", nil
	}
	
	session, err := sessionRepo.GetByID(token)
	if err != nil {
		return "", err
	}
	if session == nil {
		return "", nil
	}
	return session.UserID, nil
}
