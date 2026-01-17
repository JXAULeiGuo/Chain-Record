package handlers

import (
	"encoding/json"
	"net/http"

	"github.com/gorilla/mux"
)

// RegisterHealthRoutes 注册健康检查路由
func RegisterHealthRoutes(router *mux.Router) {
	router.HandleFunc("/health", HealthCheck).Methods(http.MethodGet)
	router.HandleFunc("/api/v1/health", HealthCheckV1).Methods(http.MethodGet)
}

// HealthCheck 健康检查
func HealthCheck(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	
	response := map[string]interface{}{
		"status": "ok",
	}
	json.NewEncoder(w).Encode(response)
}

// HealthCheckV1 API v1 健康检查
func HealthCheckV1(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	
	response := map[string]interface{}{
		"status": "ok",
		"version": "v1",
	}
	json.NewEncoder(w).Encode(response)
}
