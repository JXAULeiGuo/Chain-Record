package handlers

import (
	"encoding/json"
	"net/http"

	"github.com/gorilla/mux"
)

// RegisterAuditRoutes 注册审计路由
func RegisterAuditRoutes(router *mux.Router) {
	router.HandleFunc("/api/v1/audit/logs", GetAuditLogs).Methods(http.MethodGet)
	router.HandleFunc("/api/v1/audit/reports", ExportAuditReport).Methods(http.MethodPost)
}

// GetAuditLogs 获取审计日志
func GetAuditLogs(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)

	response := map[string]interface{}{
		"logs": []map[string]interface{}{
			{
				"id":        "log_...",
				"actor":     "user_...",
				"action":    "claim.created",
				"targetType": "claim",
				"targetId":  "clm_...",
				"timestamp": "2026-01-16T12:00:00Z",
				"ipAddress": "192.168.1.1",
			},
		},
		"total": 1,
	}
	json.NewEncoder(w).Encode(response)
}

// ExportAuditReport 导出审计报告
func ExportAuditReport(w http.ResponseWriter, r *http.Request) {
	var req map[string]interface{}
	json.NewDecoder(r.Body).Decode(&req)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)

	response := map[string]interface{}{
		"reportId":   "rpt_...",
		"format":     req["format"],
		"status":     "generating",
		"downloadUrl": "https://api.linkchain.io/download/rpt_...",
	}
	json.NewEncoder(w).Encode(response)
}
