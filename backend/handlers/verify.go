package handlers

import (
	"encoding/json"
	"net/http"

	"github.com/gorilla/mux"
)

// RegisterVerifyRoutes 注册验证路由
func RegisterVerifyRoutes(router *mux.Router) {
	router.HandleFunc("/api/v1/verify", VerifyURL).Methods(http.MethodPost)
	router.HandleFunc("/api/v1/verify/certificate", VerifyCertificate).Methods(http.MethodPost)
}

// VerifyURL 验证 URL 声明
func VerifyURL(w http.ResponseWriter, r *http.Request) {
	var req map[string]interface{}
	json.NewDecoder(r.Body).Decode(&req)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)

	response := map[string]interface{}{
		"verified":  true,
		"url":       req["url"],
		"claims": []map[string]interface{}{
			{
				"claimId":  "clm_...",
				"owner":    "0x...",
				"platform": "BLOG",
				"status":   "CONFIRMED",
				"timestamp": "2026-01-16T12:00:00Z",
			},
		},
	}
	json.NewEncoder(w).Encode(response)
}

// VerifyCertificate 验证证书
func VerifyCertificate(w http.ResponseWriter, r *http.Request) {
	var req map[string]interface{}
	json.NewDecoder(r.Body).Decode(&req)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)

	response := map[string]interface{}{
		"valid": true,
		"certificateId": req["certificateId"],
		"claim": map[string]interface{}{
			"verified": true,
			"chainId": "20260116",
			"txHash": "0x...",
		},
	}
	json.NewEncoder(w).Encode(response)
}
