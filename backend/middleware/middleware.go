package middleware

import (
	"fmt"
	"net/http"
	"strings"
	"time"

	"github.com/sirupsen/logrus"
)

var log = logrus.New()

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
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusOK)
			return
		}

		next.ServeHTTP(w, r)
	})
}

// AuthMiddleware 验证 JWT token
func AuthMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// 排除不需要认证的路由
		if shouldSkipAuth(r.URL.Path) {
			next.ServeHTTP(w, r)
			return
		}

		// 从 Authorization header 中提取 token
		authHeader := r.Header.Get("Authorization")
		if authHeader == "" {
			http.Error(w, "Missing authorization header", http.StatusUnauthorized)
			return
		}

		// 验证 Bearer token 格式
		parts := strings.SplitN(authHeader, " ", 2)
		if len(parts) != 2 || parts[0] != "Bearer" {
			http.Error(w, "Invalid authorization header format", http.StatusUnauthorized)
			return
		}

		token := parts[1]

		// TODO: 验证 JWT token
		if !validateToken(token) {
			http.Error(w, "Invalid token", http.StatusUnauthorized)
			return
		}

		next.ServeHTTP(w, r)
	})
}

func shouldSkipAuth(path string) bool {
	// 不需要认证的路由
	skipPaths := []string{
		"/health",
		"/api/v1/profiles/",  // 公开展示页
		"/api/v1/verify",     // 公开验证
	}

	for _, skipPath := range skipPaths {
		if strings.HasPrefix(path, skipPath) {
			return true
		}
	}
	return false
}

func validateToken(token string) bool {
	// TODO: 实现 JWT 验证逻辑，对接 OIDC provider
	// 临时实现：接受任何 token（生产环境需完善）
	if token == "" {
		return false
	}
	return true
}

// ErrorResponse 统一错误响应格式
type ErrorResponse struct {
	Error struct {
		Code    string      `json:"code"`
		Message string      `json:"message"`
		Details interface{} `json:"details,omitempty"`
	} `json:"error"`
	RequestID string `json:"requestId"`
}

// WriteError 写入统一格式的错误响应
func WriteError(w http.ResponseWriter, statusCode int, code string, message string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(statusCode)
	
	response := ErrorResponse{
		RequestID: fmt.Sprintf("req_%d", time.Now().UnixNano()),
	}
	response.Error.Code = code
	response.Error.Message = message
	
	// TODO: 序列化并写入 JSON 响应
}
