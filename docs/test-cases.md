# 测试用例清单｜LinkChain BaaS

## 1. 测试范围
- 合约（单元/集成）：事件、状态机、权限、幂等、升级/暂停（如启用）
- API（单元/集成）：鉴权、输入校验、幂等、异步上链、证书
- E2E（端到端）：绑定账号 -> 验证 -> 提交 Claim -> 确认 -> 导出 -> 第三方校验
- 安全：越权、注入、重放、签名滥用
- 性能与稳定：并发提交、链事件延迟、节点故障恢复

## 2. 合约测试用例
### CC-01 createClaim 正常路径
- Given：有效 tenantId/platform/accountRef/urlHash/contentHash
- When：调用 createClaim
- Then：返回 claimId；触发 ClaimCreated；owner=msg.sender；createdAt>0

### CC-02 createClaim 幂等/重复
- Given：同一组输入导致同一 claimId
- When：重复调用
- Then：第二次应 revert（或返回已存在标记，按实现）

### CC-03 revokeClaim 权限
- Given：claimId 属于 ownerA
- When：ownerB 调用 revokeClaim
- Then：revert
- When：ownerA 调用 revokeClaim
- Then：触发 ClaimRevoked；状态更新为 REVOKED

### CC-04 supersedeClaim 链路
- Given：oldClaim ACTIVE
- When：supersedeClaim(old,new)
- Then：触发 ClaimSuperseded；old 状态 SUPERSEDED

### CA-01 账号 attest 权限（如引入 Notary/Verifier role）
- Given：attestor 不在 allowlist
- When：attestAccount/attestClaim
- Then：revert

## 3. API 测试用例
### API-01 /claims 提交（异步）
- Given：JWT 正常、输入 URL 含 fragment 与可跟踪参数
- When：POST /claims
- Then：返回 202；canonicalUrl 去除 fragment；urlHash 一致；status=PENDING；有 txHash

### API-02 /claims/{id} 确认
- Given：indexer 已同步事件
- When：GET /claims/{id}
- Then：status=CONFIRMED；包含 blockNumber/chainTimestamp

### API-03 幂等键
- Given：相同 Idempotency-Key 重复提交
- Then：返回同一 claimId 与 txHash（或同一 PENDING 记录）

### API-04 /verify 校验
- Given：URL 与快照
- Then：match.found=true；matchedBy 包含 urlHash/contentHash；chainProof 完整

### API-05 越权访问
- Given：tenantA 用户访问 tenantB 的 claim
- Then：403

## 4. E2E 用例
### E2E-01 完整流程（MVP）
1) 登录（Keycloak OIDC）
2) link account
3) challenge + verify（文本验证）
4) submit claim（含快照）
5) 等待 confirmed webhook 或轮询
6) 导出 JSON/PDF 证书
7) 第三方 verify：仅凭 URL+快照+证书完成独立校验

## 5. 安全测试
- 重放：重复提交同一签名声明（若启用 EIP-712），应拒绝或标记已用 nonce
- 注入：URL/metadata 注入（XSS、SQLi），应防护
- 资源滥用：并发刷 /claims，网关限流生效

## 6. 性能与稳定
- 并发：100 rps 提交（入队）P95 < 500ms
- 链确认：事件同步延迟 P95 < 5s（取决于 block period）
- 故障：停 1 个 validator，网络仍可出块（取决于 n 与容错阈值）