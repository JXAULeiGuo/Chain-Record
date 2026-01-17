# 架构设计｜LinkChain BaaS（Besu QBFT/IBFT + IAM + KMS/HSM）

## 1. 架构总览
本系统分为 5 层：
1) Access：API Gateway/Ingress、WAF、RateLimit、TLS
2) Identity：Keycloak（OIDC/SAML）、RBAC/ABAC、Tenant 隔离
3) Chain：Besu 私网（QBFT/IBFT），RPC 节点与验证节点分离
4) Signing：Web3Signer + KMS/HSM/Vault（密钥托管与交易签名）
5) App：Claim/Account/Indexer/Audit/Console 等业务服务与索引

## 2. 组件与职责
### 2.1 区块链网络（Besu）
- Validator Nodes（QBFT）：负责出块与最终性；至少 4 个（容错/治理需要）。
- RPC Nodes（非验证）：提供 JSON-RPC/WS 给业务服务；可水平扩展。
- Bootnode（可选）：节点发现与初始连接。

### 2.2 签名系统（Web3Signer）
- 提供 eth_sendTransaction：根据 signing key 生成 raw tx，并通过 eth_sendRawTransaction 转发给 Besu。
- 密钥后端：KMS/HSM（或 Vault Transit）实现“密钥不出安全边界”。

### 2.3 身份与权限（Keycloak）
- OIDC：登录、token 签发、用户/组/角色映射。
- SAML：与企业 IdP 集成（可选）。
- 资源授权：服务端以 JWT claims / realm roles / client roles 执行 RBAC。

### 2.4 业务服务
- claim-service：接收 URL/快照，计算 hash，创建 Claim，上链，返回凭证。
- identity-service：账号绑定与验证（challenge/DNS/OAuth），生成 Attestation（链上/链下）。
- indexer-service：订阅链上事件（log），落库并提供检索能力。
- audit-service：聚合审计日志与合规报表导出。
- console-web：管理台与公开展示页。

## 3. 数据流与关键序列
### 3.1 提交 Claim（异步上链）
1) Client -> Gateway -> claim-service（携带 OIDC JWT）
2) claim-service：
   - canonicalize URL
   - urlHash = keccak256(canonicalUrl)
   - contentHash = sha256(snapshotBytes)（若上传快照）
   - 生成 claimId（链下预计算，用于幂等）
3) claim-service -> Web3Signer: eth_sendTransaction（合约调用数据）
4) Web3Signer -> Besu RPC: eth_sendRawTransaction
5) txHash 返回给 claim-service；claim-service 写入 DB（PENDING）
6) indexer-service 监听 ClaimCreated 事件：落库为 CONFIRMED，并回写区块高度、timestamp

### 3.2 验证（在线）
1) Client -> verify API：提交 URL/快照
2) 服务端重新计算 urlHash/contentHash，查询 DB/链事件
3) 输出：匹配的 claimId、链上证据要素、签名归属、账号验证状态

## 4. 数据模型（链下）
### 4.1 PostgreSQL 表（建议）
- tenants(id, name, status, created_at)
- users(id, tenant_id, keycloak_sub, display_name, created_at)
- profiles(id, user_id, public_slug, metadata_json, created_at, updated_at)
- social_accounts(id, user_id, platform, handle, url, verify_level, verify_proof_hash, verified_at, expires_at)
- claims(id, user_id, platform, account_id, canonical_url, url_hash, content_hash, status, tx_hash, block_number, chain_timestamp, created_at)
- claim_certificates(id, claim_id, type, object_uri, checksum, created_at)
- audit_logs(id, tenant_id, actor_sub, action, target_type, target_id, request_hash, ip, ua, created_at)

## 5. 多租户与隔离策略
- 逻辑隔离（MVP）：Tenant 字段隔离 + 统一链网络（合约按 tenantId 分区）。
- 强隔离（增强）：每租户独立合约实例/独立 RPC key；必要时独立链（成本高）。

## 6. 可观测与SLO
- 指标：请求量、P95、失败率、链提交成功率、事件同步延迟
- 日志：审计日志 + 业务日志 + 链节点日志
- 追踪：traceId 贯穿 gateway -> services -> web3signer -> besu

## 7. 关键设计选择
- 共识：QBFT 优先（私网推荐企业级 BFT PoA，2/3 超多数签名最终性）。
- 交易发送：Web3Signer 统一签名转发，业务服务不持有私钥。
- 签名：Claim 支持 EIP-712（可选）用于“声明文本签名”，链上存证存 hash 与签名者地址映射。