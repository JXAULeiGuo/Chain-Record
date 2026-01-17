package handlers

import (
	"encoding/json"
	"net/http"

	"github.com/google/uuid"
	"github.com/gorilla/mux"
)

// RegisterAccountRoutes 注册 Account 路由
func RegisterAccountRoutes(router *mux.Router) {
	router.HandleFunc("/api/v1/accounts/link", LinkAccount).Methods(http.MethodPost)
	router.HandleFunc("/api/v1/accounts/{accountId}/challenge", GetChallenge).Methods(http.MethodPost)
	router.HandleFunc("/api/v1/accounts/{accountId}/verify", VerifyAccount).Methods(http.MethodPost)
}

// LinkAccount 绑定社交账号
func LinkAccount(w http.ResponseWriter, r *http.Request) {
	var req map[string]interface{}
	json.NewDecoder(r.Body).Decode(&req)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)

	response := map[string]interface{}{
		"account": map[string]interface{}{
			"id":           "acc_" + uuid.New().String(),
			"platform":     req["platform"],
			"handle":       req["handle"],
			"accountUrl":   req["accountUrl"],
			"verifyLevel":  "UNVERIFIED",
		},
	}
	json.NewEncoder(w).Encode(response)
}

// GetChallenge 获取账号验证挑战
func GetChallenge(w http.ResponseWriter, r *http.Request) {
	_ = mux.Vars(r)["accountId"] // accountID 已声明但暂不使用，先用 _ 表示

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)

	response := map[string]interface{}{
		"challenge": map[string]interface{}{
			"type":         "TEXT",
			"code":         "LC-VERIFY-" + uuid.New().String(),
			"instructions": "Place this code in your account bio or a pinned post",
			"expiresAt":    "2026-01-18T00:00:00Z",
		},
	}
	json.NewEncoder(w).Encode(response)
}

// VerifyAccount 验证账号
func VerifyAccount(w http.ResponseWriter, r *http.Request) {
	accountID := mux.Vars(r)["accountId"]

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)

	response := map[string]interface{}{
		"verified": true,
		"accountId": accountID,
		"verifyLevel": "VERIFIED",
		"verifiedAt": "2026-01-16T12:00:00Z",
	}
	json.NewEncoder(w).Encode(response)
}
