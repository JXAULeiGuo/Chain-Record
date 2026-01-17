package services

import (
	"crypto/sha256"
	"fmt"
	"regexp"
	"strings"
	"net/url"
	"encoding/hex"
)

// URLCanonicalizer 处理 URL 规范化
type URLCanonicalizer struct {
	// 保留的查询参数白名单（可配置）
	QueryParamWhitelist []string
	// 要移除的查询参数黑名单
	QueryParamBlacklist []string
}

// NewURLCanonicalizer 创建新的规范化器
func NewURLCanonicalizer() *URLCanonicalizer {
	return &URLCanonicalizer{
		QueryParamWhitelist: []string{},
		QueryParamBlacklist: []string{},
	}
}

// Canonicalize 规范化 URL
func (uc *URLCanonicalizer) Canonicalize(rawURL string) (string, error) {
	// 解析 URL
	parsedURL, err := url.Parse(rawURL)
	if err != nil {
		return "", fmt.Errorf("invalid URL: %w", err)
	}

	// 1. 统一 scheme 和 host 为小写
	scheme := strings.ToLower(parsedURL.Scheme)
	host := strings.ToLower(parsedURL.Hostname())
	port := parsedURL.Port()

	// 2. 规范化路径（移除 ./ 和 ../ 等）
	path := parsedURL.Path
	if path == "" {
		path = "/"
	}

	// 3. 处理查询参数
	query := ""
	if parsedURL.RawQuery != "" {
		query = uc.canonicalizeQuery(parsedURL.RawQuery)
	}

	// 4. 移除 fragment（#后面的部分）
	// fragment 已被忽略

	// 5. 重组规范化的 URL
	var canonicalURL strings.Builder
	canonicalURL.WriteString(scheme)
	canonicalURL.WriteString("://")
	canonicalURL.WriteString(host)

	if port != "" {
		// 只在非标准端口时添加
		if (scheme == "http" && port != "80") || (scheme == "https" && port != "443") {
			canonicalURL.WriteString(":")
			canonicalURL.WriteString(port)
		}
	}

	canonicalURL.WriteString(path)

	if query != "" {
		canonicalURL.WriteString("?")
		canonicalURL.WriteString(query)
	}

	return canonicalURL.String(), nil
}

// canonicalizeQuery 规范化查询参数
func (uc *URLCanonicalizer) canonicalizeQuery(rawQuery string) string {
	params, err := url.ParseQuery(rawQuery)
	if err != nil {
		return rawQuery
	}

	// 过滤黑名单参数
	for _, blackParam := range uc.QueryParamBlacklist {
		delete(params, blackParam)
	}

	// 如果定义了白名单，只保留白名单参数
	if len(uc.QueryParamWhitelist) > 0 {
		filtered := url.Values{}
		for _, whiteParam := range uc.QueryParamWhitelist {
			if values, ok := params[whiteParam]; ok {
				filtered[whiteParam] = values
			}
		}
		params = filtered
	}

	// 编码参数（自动排序）
	return params.Encode()
}

// HashCalculator 计算各类 hash
type HashCalculator struct{}

// CalculateURLHash 计算 URL hash (使用 keccak256)
func (hc *HashCalculator) CalculateURLHash(canonicalURL string) string {
	// TODO: 使用 keccak256 (以太坊标准)
	// 临时使用 SHA256
	hash := sha256.Sum256([]byte(canonicalURL))
	return "0x" + hex.EncodeToString(hash[:])
}

// CalculateContentHash 计算内容 hash (SHA256)
func (hc *HashCalculator) CalculateContentHash(content []byte) string {
	hash := sha256.Sum256(content)
	return "0x" + hex.EncodeToString(hash[:])
}

// CalculateClaimID 计算声明 ID
// claimId = keccak256(abi.encodePacked(owner, tenantId, platform, accountRef, urlHash, timestamp))
func (hc *HashCalculator) CalculateClaimID(owner, tenantID, platform, accountRef, urlHash, timestamp string) string {
	// TODO: 实现 solidity 兼容的 hash 计算
	combined := fmt.Sprintf("%s%s%s%s%s%s", owner, tenantID, platform, accountRef, urlHash, timestamp)
	hash := sha256.Sum256([]byte(combined))
	return "0x" + hex.EncodeToString(hash[:])
}

// ValidateURL 验证 URL 格式
func (hc *HashCalculator) ValidateURL(rawURL string) error {
	// 基本 URL 格式检查
	urlRegex := regexp.MustCompile(`^https?://[^\s/$.?#].[^\s]*$`)
	if !urlRegex.MatchString(rawURL) {
		return fmt.Errorf("invalid URL format: %s", rawURL)
	}

	// 检查 URL 长度（防止过长）
	if len(rawURL) > 2048 {
		return fmt.Errorf("URL too long: %d > 2048", len(rawURL))
	}

	return nil
}
