package handlers

import (
	"encoding/json"
	"net/http"

	"github.com/google/uuid"
	"github.com/gorilla/mux"
)

// RegisterClaimRoutes 注册 Claim 路由
func RegisterClaimRoutes(router *mux.Router) {
	router.HandleFunc("/api/v1/claims", CreateClaim).Methods(http.MethodPost)
	router.HandleFunc("/api/v1/claims/{claimId}", GetClaim).Methods(http.MethodGet)
	router.HandleFunc("/api/v1/claims/{claimId}/revoke", RevokeClaim).Methods(http.MethodPost)
}

// CreateClaim 创建链接确权声明
func CreateClaim(w http.ResponseWriter, r *http.Request) {
	var req map[string]interface{}
	json.NewDecoder(r.Body).Decode(&req)

	claimID := "clm_" + uuid.New().String()

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)

	response := map[string]interface{}{
		"claim": map[string]interface{}{
			"claimId":     claimID,
			"url":         req["url"],
			"platform":    req["platform"],
			"status":      "PENDING",
			"txHash":      nil,
			"createdAt":   "2026-01-16T12:00:00Z",
		},
	}
	json.NewEncoder(w).Encode(response)
}

// GetClaim 获取声明详情
func GetClaim(w http.ResponseWriter, r *http.Request) {
	claimID := mux.Vars(r)["claimId"]

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)

	response := map[string]interface{}{
		"claim": map[string]interface{}{
			"claimId":   claimID,
			"status":    "CONFIRMED",
			"txHash":    "0x123456...",
			"blockNum":  1234567,
			"timestamp": "2026-01-16T12:00:00Z",
		},
	}
	json.NewEncoder(w).Encode(response)
}

// RevokeClaim 撤销声明
func RevokeClaim(w http.ResponseWriter, r *http.Request) {
	claimID := mux.Vars(r)["claimId"]

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)

	response := map[string]interface{}{
		"claimId": claimID,
		"status":  "REVOKED",
		"reason":  "User requested revocation",
	}
	json.NewEncoder(w).Encode(response)
}
