package handlers

import (
	"database/sql"
	"encoding/json"
	"net/http"

	"github.com/gorilla/mux"
	"linkchain-baas/models"
	"linkchain-baas/repository"
)

var (
	accountRepo *repository.AccountRepository
	visitRepo   *repository.VisitRepository
)

// InitProfileHandlers 初始化 Profile 处理器
func InitProfileHandlers(db *sql.DB) {
	accountRepo = repository.NewAccountRepository(db)
	visitRepo = repository.NewVisitRepository(db)
}

// RegisterProfileRoutes 注册 Profile 路由
func RegisterProfileRoutes(router *mux.Router) {
	router.HandleFunc("/api/v1/profiles/{username}", GetPublicProfile).Methods(http.MethodGet)
	router.HandleFunc("/api/v1/profiles/me", GetMyProfile).Methods(http.MethodGet)
	router.HandleFunc("/api/v1/profiles/me", UpdateMyProfile).Methods(http.MethodPut)
	router.HandleFunc("/api/v1/profiles/{userId}/visit", RecordProfileVisit).Methods(http.MethodPost)
}

// GetPublicProfile 获取公开 Profile 页面
func GetPublicProfile(w http.ResponseWriter, r *http.Request) {
	username := mux.Vars(r)["username"]

	// 查找用户
	user, err := userRepo.GetByUsername(username)
	if err != nil {
		respondError(w, http.StatusInternalServerError, "服务器错误")
		return
	}
	if user == nil {
		respondError(w, http.StatusNotFound, "用户不存在")
		return
	}

	// 获取用户的社交账号
	accounts, err := accountRepo.GetByUserID(user.ID)
	if err != nil {
		respondError(w, http.StatusInternalServerError, "服务器错误")
		return
	}

	// 获取用户的声明
	claims, err := claimRepo.GetByUserID(user.ID)
	if err != nil {
		respondError(w, http.StatusInternalServerError, "服务器错误")
		return
	}

	// 构造响应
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
		})
	}

	claimResponses := make([]models.ClaimResponse, 0)
	for _, c := range claims {
		claimResponses = append(claimResponses, c.ToResponse())
	}

	respondJSON(w, http.StatusOK, models.APIResponse{
		Success: true,
		Data: map[string]interface{}{
			"profile": user.ToResponse(),
			"accounts": accountResponses,
			"claims":   claimResponses,
		},
	})
}

// GetMyProfile 获取当前用户 Profile
func GetMyProfile(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("userID")
	if userID == nil {
		respondError(w, http.StatusUnauthorized, "未登录")
		return
	}

	user, err := userRepo.GetByID(userID.(string))
	if err != nil || user == nil {
		respondError(w, http.StatusUnauthorized, "用户不存在")
		return
	}

	// 获取用户的社交账号
	accounts, err := accountRepo.GetByUserID(user.ID)
	if err != nil {
		respondError(w, http.StatusInternalServerError, "服务器错误")
		return
	}

	// 获取用户的声明
	claims, err := claimRepo.GetByUserID(user.ID)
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
		})
	}

	claimResponses := make([]models.ClaimResponse, 0)
	for _, c := range claims {
		claimResponses = append(claimResponses, c.ToResponse())
	}

	respondJSON(w, http.StatusOK, models.APIResponse{
		Success: true,
		Data: map[string]interface{}{
			"profile":  user.ToResponse(),
			"accounts": accountResponses,
			"claims":   claimResponses,
		},
	})
}

// UpdateMyProfile 更新当前用户 Profile
func UpdateMyProfile(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("userID")
	if userID == nil {
		respondError(w, http.StatusUnauthorized, "未登录")
		return
	}

	var req models.UpdateProfileRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		respondError(w, http.StatusBadRequest, "无效的请求参数")
		return
	}

	user, err := userRepo.GetByID(userID.(string))
	if err != nil || user == nil {
		respondError(w, http.StatusUnauthorized, "用户不存在")
		return
	}

	// 更新字段
	if req.DisplayName != "" {
		user.DisplayName = sql.NullString{String: req.DisplayName, Valid: true}
	}
	if req.Bio != "" {
		user.Bio = sql.NullString{String: req.Bio, Valid: true}
	}
	if req.Avatar != "" {
		user.Avatar = sql.NullString{String: req.Avatar, Valid: true}
	}
	if req.ThemeID != "" {
		user.ThemeID = req.ThemeID
	}

	if err := userRepo.Update(user); err != nil {
		respondError(w, http.StatusInternalServerError, "更新失败")
		return
	}

	respondJSON(w, http.StatusOK, models.APIResponse{
		Success: true,
		Data:    user.ToResponse(),
		Message: "更新成功",
	})
}

// RecordProfileVisit 记录主页访问
func RecordProfileVisit(w http.ResponseWriter, r *http.Request) {
	profileUserID := mux.Vars(r)["userId"]

	// 获取访问者信息
	var visitorID string
	if uid := r.Context().Value("userID"); uid != nil {
		visitorID = uid.(string)
	}

	visitorIP := getClientIP(r)
	visitorUA := r.UserAgent()
	referer := r.Header.Get("Referer")

	// 记录访问
	if err := visitRepo.RecordVisit(profileUserID, visitorID, visitorIP, visitorUA, referer); err != nil {
		respondError(w, http.StatusInternalServerError, "记录失败")
		return
	}

	// 获取最新访问次数
	count, _ := visitRepo.GetVisitCount(profileUserID)

	respondJSON(w, http.StatusOK, models.APIResponse{
		Success: true,
		Data: map[string]interface{}{
			"views": count,
		},
	})
}
