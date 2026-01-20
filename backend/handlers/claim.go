package handlers

import (
	"database/sql"
	"encoding/json"
	"net/http"

	"github.com/gorilla/mux"
	"linkchain-baas/models"
	"linkchain-baas/repository"
)

var claimRepo *repository.ClaimRepository
var reviewRepo *repository.ReviewRepository

// InitClaimHandlers 初始化 Claim 处理器
func InitClaimHandlers(db *sql.DB) {
	claimRepo = repository.NewClaimRepository(db)
	reviewRepo = repository.NewReviewRepository(db)
}

// RegisterClaimRoutes 注册 Claim 路由
func RegisterClaimRoutes(router *mux.Router) {
	router.HandleFunc("/api/v1/claims", ListClaims).Methods(http.MethodGet)
	router.HandleFunc("/api/v1/claims", CreateClaim).Methods(http.MethodPost)
	router.HandleFunc("/api/v1/claims/{claimId}", GetClaim).Methods(http.MethodGet)
	router.HandleFunc("/api/v1/claims/{claimId}", DeleteClaim).Methods(http.MethodDelete)
	router.HandleFunc("/api/v1/claims/{claimId}/verify", VerifyClaim).Methods(http.MethodPost)
}

// ListClaims 获取当前用户的所有声明
func ListClaims(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("userID")
	if userID == nil {
		respondError(w, http.StatusUnauthorized, "未登录")
		return
	}

	claims, err := claimRepo.GetByUserID(userID.(string))
	if err != nil {
		respondError(w, http.StatusInternalServerError, "服务器错误")
		return
	}

	claimResponses := make([]models.ClaimResponse, 0)
	for _, c := range claims {
		claimResponses = append(claimResponses, c.ToResponse())
	}

	respondJSON(w, http.StatusOK, models.APIResponse{
		Success: true,
		Data:    claimResponses,
	})
}

// CreateClaim 创建链接声明
func CreateClaim(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("userID")
	if userID == nil {
		respondError(w, http.StatusUnauthorized, "未登录")
		return
	}

	var req models.CreateClaimRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		respondError(w, http.StatusBadRequest, "无效的请求参数")
		return
	}

	if req.URL == "" {
		respondError(w, http.StatusBadRequest, "链接不能为空")
		return
	}

	// 获取用户信息
	user, err := userRepo.GetByID(userID.(string))
	if err != nil || user == nil {
		respondError(w, http.StatusUnauthorized, "用户不存在")
		return
	}

	// 创建声明
	claimID := repository.GenerateID("clm")
	claim := &models.Claim{
		ID:         claimID,
		UserID:     userID.(string),
		Title:      sql.NullString{String: req.Title, Valid: req.Title != ""},
		URL:        req.URL,
		URLHash:    repository.HashURL(req.URL),
		PlatformID: req.PlatformID,
		IsOnChain:  false,
		IsVerified: false,
		Status:     2, // 审核中
	}

	if claim.PlatformID == "" {
		claim.PlatformID = "website"
	}

	if err := claimRepo.Create(claim); err != nil {
		respondError(w, http.StatusInternalServerError, "创建失败")
		return
	}

	// 同时创建审核队列项
	displayName := user.Username
	if user.DisplayName.Valid {
		displayName = user.DisplayName.String
	}
	
	reviewItem := &models.ReviewQueue{
		ID:              repository.GenerateID("rev"),
		ClaimID:         claimID,
		UserID:          userID.(string),
		UserDisplayName: sql.NullString{String: displayName, Valid: true},
		URL:             req.URL,
		Title:           sql.NullString{String: req.Title, Valid: req.Title != ""},
		PlatformID:      sql.NullString{String: claim.PlatformID, Valid: true},
		Status:          "pending",
		RequiredReviews: 3,
		ApproveCount:    0,
		RejectCount:     0,
	}

	if err := reviewRepo.CreateReviewQueue(reviewItem); err != nil {
		// 如果创建审核队列失败，回滚 claim 状态
		claimRepo.UpdateStatus(claimID, 1)
	}

	respondJSON(w, http.StatusCreated, models.APIResponse{
		Success: true,
		Data:    claim.ToResponse(),
		Message: "声明创建成功，已提交审核",
	})
}

// GetClaim 获取声明详情
func GetClaim(w http.ResponseWriter, r *http.Request) {
	claimID := mux.Vars(r)["claimId"]

	claim, err := claimRepo.GetByID(claimID)
	if err != nil {
		respondError(w, http.StatusInternalServerError, "服务器错误")
		return
	}
	if claim == nil {
		respondError(w, http.StatusNotFound, "声明不存在")
		return
	}

	// 获取审核状态
	reviewItem, _ := reviewRepo.GetByClaimID(claimID)
	var reviewStatus map[string]interface{}
	if reviewItem != nil {
		reviewStatus = map[string]interface{}{
			"id":              reviewItem.ID,
			"status":          reviewItem.Status,
			"approveCount":    reviewItem.ApproveCount,
			"rejectCount":     reviewItem.RejectCount,
			"requiredReviews": reviewItem.RequiredReviews,
		}
	}

	respondJSON(w, http.StatusOK, models.APIResponse{
		Success: true,
		Data: map[string]interface{}{
			"claim":  claim.ToResponse(),
			"review": reviewStatus,
		},
	})
}

// DeleteClaim 删除声明
func DeleteClaim(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("userID")
	if userID == nil {
		respondError(w, http.StatusUnauthorized, "未登录")
		return
	}

	claimID := mux.Vars(r)["claimId"]

	// 检查权限
	claim, err := claimRepo.GetByID(claimID)
	if err != nil || claim == nil {
		respondError(w, http.StatusNotFound, "声明不存在")
		return
	}
	if claim.UserID != userID.(string) {
		respondError(w, http.StatusForbidden, "无权限删除")
		return
	}

	// 软删除
	if err := claimRepo.UpdateStatus(claimID, 0); err != nil {
		respondError(w, http.StatusInternalServerError, "删除失败")
		return
	}

	respondJSON(w, http.StatusOK, models.APIResponse{
		Success: true,
		Message: "删除成功",
	})
}

// VerifyClaim 验证声明（模拟上链）
func VerifyClaim(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("userID")
	if userID == nil {
		respondError(w, http.StatusUnauthorized, "未登录")
		return
	}

	claimID := mux.Vars(r)["claimId"]

	// 检查权限
	claim, err := claimRepo.GetByID(claimID)
	if err != nil || claim == nil {
		respondError(w, http.StatusNotFound, "声明不存在")
		return
	}
	if claim.UserID != userID.(string) {
		respondError(w, http.StatusForbidden, "无权限操作")
		return
	}

	// 检查是否已审核通过
	if !claim.IsVerified {
		respondError(w, http.StatusBadRequest, "声明尚未通过审核")
		return
	}

	// 检查用户积分
	user, _ := userRepo.GetByID(userID.(string))
	if user.Credits < 1 {
		respondError(w, http.StatusPaymentRequired, "积分不足，无法上链")
		return
	}

	// 扣除积分
	userRepo.UpdateCredits(userID.(string), -1)
	creditsRepo.Log(userID.(string), -1, user.Credits-1, "chain_cost", claimID, "上链消耗")

	// 模拟上链（实际项目中这里会调用区块链服务）
	txHash := "0x" + repository.HashURL(claim.URL+claim.ID)[:64]
	chainID := int64(20260116)
	blockNumber := int64(1234567)

	if err := claimRepo.UpdateOnChain(claimID, txHash, chainID, blockNumber); err != nil {
		respondError(w, http.StatusInternalServerError, "上链失败")
		return
	}

	respondJSON(w, http.StatusOK, models.APIResponse{
		Success: true,
		Data: map[string]interface{}{
			"claimId":     claimID,
			"txHash":      txHash,
			"chainId":     chainID,
			"blockNumber": blockNumber,
		},
		Message: "上链成功",
	})
}
