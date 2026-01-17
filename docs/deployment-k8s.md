# 部署手册｜Kubernetes + Besu(QBFT/IBFT) + Web3Signer + Keycloak + App Services

## 1. 目标拓扑（生产建议）
- besu-validators: 4~7（跨 AZ/节点池）
- besu-rpc: 2~N（可水平扩展）
- web3signer: 2（无状态，可水平扩展；后端接 KMS/HSM/Vault）
- keycloak: 2（+ PostgreSQL）
- app-services: claim/identity/indexer/audit/console（按负载扩缩）
- observability: prometheus/grafana/loki/otel（可选但强烈建议）

## 2. 命名空间
- chain-system
- signing-system
- iam-system
- app-system
- observability

## 3. Besu 私网（QBFT 推荐）
### 3.1 Genesis 与 chainId
- 选择私网 chainId（如 20260116）
- QBFT 配置写入 genesis.json（block period、epoch length 等）
- Validator 地址集合写入 extraData（或使用 validator selection method）

注意：QBFT 为私网推荐企业级共识；需要 2/3 以上验证者签名确认区块最终性。

### 3.2 部署（Helm/StatefulSet）
- validators 使用 StatefulSet + PVC（链数据存储）
- rpc nodes 使用 Deployment + PVC（可选）
- NetworkPolicy：RPC 仅允许来自 gateway/web3signer/app 的访问

### 3.3 RPC 安全
- 仅内网暴露
- 白名单 JSON-RPC 方法
- 限流/配额在网关侧实现

## 4. Web3Signer（签名与转发）
### 4.1 模式
- web3signer 提供 eth_sendTransaction
- 内部对接 KMS/HSM/Vault 取 signing key
- web3signer 将签名后的 raw tx 通过 eth_sendRawTransaction 提交 Besu

### 4.2 配置要点
- 链 endpoint：besu-rpc 的 ClusterIP
- key backend：KMS/HSM/Vault
- 签名 key：按 tenant/user 策略映射（MVP：平台托管地址池）

## 5. Keycloak（OIDC/SAML）
### 5.1 安装
- Helm chart 或 Operator
- 使用独立 PostgreSQL（PVC + 备份）

### 5.2 Realm/Client 配置（最小集）
- realm: linkchain
- client: linkchain-console（public）
- client: linkchain-api（confidential, service account 可选）
- roles:
  - CREATOR, VERIFIER, TENANT_ADMIN, OPERATOR

## 6. 业务服务部署
### 6.1 环境变量（示例）
- KEYCLOAK_ISSUER
- KEYCLOAK_JWKS_URL
- DB_URL
- BESU_RPC_URL
- WEB3SIGNER_URL
- CONTRACT_ADDRESS_CONTENTCLAIM
- CONTRACT_ADDRESS_ACCOUNTS
- CHAIN_ID
- CANONICAL_URL_RULESET（json）

### 6.2 Indexer
- 订阅事件（按合约地址 + event topics）
- 记录 lastProcessedBlock（DB 表或 ConfigMap）
- 支持重放（从指定块高度重新同步）

## 7. Ingress/Gateway
- TLS（建议 cert-manager）
- 路由：/api -> app-services；/ -> console
- 限流：按 tenant/apiKey/subject
- 审计：requestId/traceId 注入

## 8. 备份与恢复
- PostgreSQL：每日全量 + WAL（或云托管）
- PVC：快照（按存储类能力）
- 对象存储：证书与快照版本化

## 9. 运维 Runbook（最小）
- 节点落后：检查 peers、磁盘 IO、CPU；必要时从快照恢复
- indexer 延迟：检查 event subscription、RPC 性能、DB 写入
- 交易失败：gas/nonce、合约 revert、web3signer key 映射

## 10. 发布流程（建议）
- GitOps：Argo CD/Flux
- CI：合约编译与测试 -> 镜像构建 -> 签名 -> 部署