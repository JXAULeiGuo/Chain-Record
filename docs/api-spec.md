# 接口文档｜LinkChain BaaS API（v1）

## 1. 约定
- Base URL：/api/v1
- Auth：OIDC Bearer Token（JWT），由 Keycloak 签发
- Content-Type：application/json
- 时间：ISO-8601（UTC）
- 分页：?page=1&pageSize=20（默认20，最大200）
- 错误格式统一返回：
  {
    "error": { "code": "STRING", "message": "STRING", "details": {...} },
    "requestId": "uuid"
  }

## 2. 身份与会话
### 2.1 GET /me
返回当前用户信息与链上地址映射。

Response 200：
{
  "user": {
    "id": "usr_...",
    "tenantId": "tnt_...",
    "displayName": "Shan",
    "keycloakSub": "uuid",
    "chainAddress": "0xabc...",
    "roles": ["CREATOR"]
  }
}

## 3. Profile（社交树）
### 3.1 GET /profiles/{slug}
公开展示页数据（可匿名访问）。

Response 200：
{
  "profile": {
    "slug": "shan",
    "displayName": "Shan",
    "bio": "...",
    "links": [
      {"platform":"BLOG","handle":"shan","url":"https://example.com"},
      {"platform":"X","handle":"@shan","url":"https://x.com/shan"}
    ],
    "claims": [
      {"claimId":"clm_...","title":"...","url":"...","createdAt":"...","status":"CONFIRMED"}
    ]
  }
}

### 3.2 PUT /profiles/me
更新个人 Profile。

Request：
{
  "displayName": "Shan",
  "bio": "....",
  "avatarUrl": "https://...",
  "publicSlug": "shan",
  "visibility": "PUBLIC"
}

Response 200：同上简化结构

## 4. 社媒账号绑定与验证
### 4.1 POST /accounts/link
Request：
{
  "platform": "BLOG",
  "handle": "shan",
  "accountUrl": "https://example.com/@shan"
}

Response 201：
{
  "account": {
    "id": "acc_...",
    "platform": "BLOG",
    "handle": "shan",
    "accountUrl": "https://example.com/@shan",
    "verifyLevel": "UNVERIFIED"
  }
}

### 4.2 POST /accounts/{accountId}/challenge
生成挑战码（MVP 采用文本挑战）。

Response 200：
{
  "challenge": {
    "type": "TEXT",
    "code": "LC-VERIFY-7F3A...-20260116",
    "instructions": "将该 code 放到个人主页简介/置顶内容/DNS TXT 记录等",
    "expiresAt": "2026-01-17T00:00:00Z"
  }
}

### 4.3 POST /accounts/{accountId}/verify
触发校验（抓取/解析/验证），并写入验证结果（可选上链 attestation）。

Request：
{
  "method": "TEXT_ON_PROFILE",
  "evidenceUrl": "https://example.com/@shan"
}

Response 200：
{
  "result": {
    "verified": true,
    "verifyLevel": "LEVEL_1",
    "proofHash": "0x...",
    "verifiedAt": "..."
  }
}

## 5. Claims（原创链接确权）
### 5.1 POST /claims
提交一个 URL 的首发声明。支持幂等（clientProvidedIdempotencyKey）。

Headers：
Idempotency-Key: <uuid>

Request：
{
  "platform": "BLOG",
  "accountId": "acc_...",
  "url": "https://example.com/post/123?utm=abc#section",
  "title": "我的原创文章标题（可选）",
  "snapshot": {
    "type": "HTML",
    "base64": "...."   // 可选，建议提供
  },
  "extra": {
    "tags": ["blockchain","writing"],
    "note": "first publish"
  }
}

Response 202（异步上链）：
{
  "claim": {
    "claimId": "clm_...",
    "status": "PENDING",
    "canonicalUrl": "https://example.com/post/123?utm=abc",
    "urlHash": "0x...",
    "contentHash": "0x...",
    "txHash": "0x...",
    "chainId": 20260116
  }
}

### 5.2 GET /claims/{claimId}
Response 200：
{
  "claim": {
    "claimId": "clm_...",
    "owner": "0xabc...",
    "platform": "BLOG",
    "accountId": "acc_...",
    "canonicalUrl": "https://example.com/post/123",
    "urlHash": "0x...",
    "contentHash": "0x...",
    "status": "CONFIRMED",
    "txHash": "0x...",
    "blockNumber": 12345,
    "chainTimestamp": "2026-01-16T10:00:00Z",
    "contract": {
      "address": "0xcontract...",
      "event": "ClaimCreated",
      "logIndex": 7
    }
  }
}

### 5.3 POST /claims/{claimId}/revoke
Request：
{ "reason": "URL 发布错误，撤销后用新链接重发" }

Response 200：
{ "claimId":"clm_...","status":"REVOKED","txHash":"0x..." }

### 5.4 POST /claims/{claimId}/certificate
生成证书（JSON/PDF）。

Request：
{ "type":"PDF" }  // JSON | PDF

Response 201：
{
  "certificate": {
    "id": "crt_...",
    "type": "PDF",
    "downloadUrl": "https://.../crt_....pdf",
    "checksum": "sha256:...."
  }
}

## 6. Verify（验证）
### 6.1 POST /verify
Request：
{
  "url": "https://example.com/post/123",
  "snapshot": { "type":"HTML", "base64":"..." } // 可选
}

Response 200：
{
  "match": {
    "found": true,
    "claimId": "clm_...",
    "matchedBy": ["urlHash","contentHash"],
    "confidence": 1.0
  },
  "chainProof": {
    "chainId": 20260116,
    "contractAddress": "0x...",
    "txHash": "0x...",
    "blockNumber": 12345,
    "eventSignature": "ClaimCreated(bytes32,address,bytes32,bytes32,...)"
  },
  "accountProof": {
    "platform": "BLOG",
    "verifyLevel": "LEVEL_1",
    "proofHash": "0x..."
  }
}

## 7. Webhooks（可选，增强）
- POST /webhooks 注册
- 事件：claim.confirmed、claim.revoked、account.verified
回调签名：HMAC-SHA256（secret per webhook）

## 8. 管理（租户/配额）（BaaS）
- GET /admin/tenants/{id}/usage
- PUT /admin/tenants/{id}/quota
- GET /admin/audit-logs?from&to&actor&action