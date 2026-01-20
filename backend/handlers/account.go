package handlers

import (
	"database/sql"
	"encoding/json"
	"net/http"

	"github.com/gorilla/mux"
	"linkchain-baas/models"
	"linkchain-baas/repository"
)

// RegisterAccountRoutes 注册社交账号路由
func RegisterAccountRoutes(router *mux.Router) {
	router.HandleFunc("/api/v1/accounts", ListAccounts).Methods(http.MethodGet)
	router.HandleFunc("/api/v1/accounts", CreateAccount).Methods(http.MethodPost)
	router.HandleFunc("/api/v1/accounts/{accountId}", DeleteAccount).Methods(http.MethodDelete)
}

// ListAccounts 获取当前用户的所有社交账号
func ListAccounts(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("userID")
	if userID == nil {
		respondError(w, http.StatusUnauthorized, "未登录")
		return
	}

	accounts, err := accountRepo.GetByUserID(userID.(string))
	if err != nil {
		respondError(w, http.StatusInternalServerError, "服务器错误")
		return
	}

	accountResponses := make([]map[string]interface{}, 0)
	for _, acc := range accounts {
		platformUsername := ""
		if acc.PlatformUsername.Valid {
			platformUsername = acc.PlatformUsername.String
		}
		accountResponses = append(accountResponses, map[string]interface{}{
			"id":               acc.ID,
			"platformId":       acc.PlatformID,
			"platformUrl":      acc.PlatformURL,
			"platformUsername": platformUsername,
			"isVerified":       acc.IsVerified,
			"displayOrder":     acc.DisplayOrder,
			"createdAt":        acc.CreatedAt.Format("2006-01-02T15:04:05Z"),
		})
	}

	respondJSON(w, http.StatusOK, models.APIResponse{
		Success: true,
		Data:    accountResponses,
	})
}

// CreateAccount 创建社交账号
func CreateAccount(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("userID")
	if userID == nil {
		respondError(w, http.StatusUnauthorized, "未登录")
		return
	}

	var req models.CreateAccountRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		respondError(w, http.StatusBadRequest, "无效的请求参数")
		return
	}

	if req.PlatformID == "" || req.PlatformURL == "" {
		respondError(w, http.StatusBadRequest, "平台和链接不能为空")
		return
	}

	// 获取现有账号数量，用于设置顺序
	existingAccounts, _ := accountRepo.GetByUserID(userID.(string))
	displayOrder := len(existingAccounts)

	account := &models.SocialAccount{
		ID:               repository.GenerateID("acc"),
		UserID:           userID.(string),
		PlatformID:       req.PlatformID,
		PlatformURL:      req.PlatformURL,
		PlatformUsername: sql.NullString{String: req.PlatformUsername, Valid: req.PlatformUsername != ""},
		IsVerified:       false,
		DisplayOrder:     displayOrder,
	}

	if err := accountRepo.Create(account); err != nil {
		respondError(w, http.StatusInternalServerError, "创建失败")
		return
	}

	platformUsername := ""
	if account.PlatformUsername.Valid {
		platformUsername = account.PlatformUsername.String
	}

	respondJSON(w, http.StatusCreated, models.APIResponse{
		Success: true,
		Data: map[string]interface{}{
			"id":               account.ID,
			"platformId":       account.PlatformID,
			"platformUrl":      account.PlatformURL,
			"platformUsername": platformUsername,
			"isVerified":       account.IsVerified,
		},
		Message: "添加成功",
	})
}

// DeleteAccount 删除社交账号
func DeleteAccount(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("userID")
	if userID == nil {
		respondError(w, http.StatusUnauthorized, "未登录")
		return
	}

	accountID := mux.Vars(r)["accountId"]

	if err := accountRepo.Delete(accountID, userID.(string)); err != nil {
		respondError(w, http.StatusInternalServerError, "删除失败")
		return
	}

	respondJSON(w, http.StatusOK, models.APIResponse{
		Success: true,
		Message: "删除成功",
	})
}
