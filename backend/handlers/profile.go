package handlers

import (
	"encoding/json"
	"net/http"

	"github.com/gorilla/mux"
)

// RegisterProfileRoutes 注册 Profile 路由
func RegisterProfileRoutes(router *mux.Router) {
	router.HandleFunc("/api/v1/profiles/{slug}", GetProfile).Methods(http.MethodGet)
	router.HandleFunc("/api/v1/profiles/me", UpdateProfile).Methods(http.MethodPut)
	router.HandleFunc("/api/v1/profiles/me", GetMyProfile).Methods(http.MethodGet)
}

// GetProfile 获取公开 Profile 页面
func GetProfile(w http.ResponseWriter, r *http.Request) {
	slug := mux.Vars(r)["slug"]
	
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)

	response := map[string]interface{}{
		"profile": map[string]interface{}{
			"slug":        slug,
			"displayName": "Example User",
			"bio":         "This is an example profile",
			"links": []map[string]interface{}{
				{
					"platform": "BLOG",
					"handle":   "example",
					"url":      "https://example.com",
				},
			},
			"claims": []interface{}{},
		},
	}
	json.NewEncoder(w).Encode(response)
}

// GetMyProfile 获取当前用户 Profile
func GetMyProfile(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)

	response := map[string]interface{}{
		"profile": map[string]interface{}{
			"displayName": "My Profile",
			"bio":         "My bio",
			"visibility":  "private",
		},
	}
	json.NewEncoder(w).Encode(response)
}

// UpdateProfile 更新当前用户 Profile
func UpdateProfile(w http.ResponseWriter, r *http.Request) {
	var req map[string]interface{}
	json.NewDecoder(r.Body).Decode(&req)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)

	response := map[string]interface{}{
		"profile": map[string]interface{}{
			"displayName": req["displayName"],
			"bio":         req["bio"],
			"updated":     true,
		},
	}
	json.NewEncoder(w).Encode(response)
}
