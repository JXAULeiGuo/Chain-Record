# 威胁建模｜LinkChain BaaS（STRIDE）

## 1. 资产清单
- 用户身份（Keycloak subject、角色、租户归属）
- 私钥/签名权（KMS/HSM/Vault/Web3Signer）
- 链上数据（Claims、Attestations）
- 链下证据（快照文件、证书PDF、抓取证据）
- 审计日志（操作、来源、请求摘要）
- RPC 网关与配额计费数据

## 2. 信任边界
- Public Internet <-> Gateway
- Gateway <-> App Services
- App Services <-> Web3Signer
- Web3Signer <-> KMS/HSM
- App/Indexer <-> Besu RPC
- Admin Plane（K8s API、CI/CD、密钥策略）

## 3. STRIDE 分析（摘要）
### S：Spoofing（冒充）
- 冒充用户：盗用 JWT / 会话
  - 缓解：OIDC 标准校验（iss/aud/exp/jwks）、短期 token、刷新策略、设备风控
- 冒充社媒账号：伪造验证页面
  - 缓解：多方法验证（DNS/.well-known 更强）、证据快照 hash、过期策略

### T：Tampering（篡改）
- 篡改链下证据：替换快照/证书
  - 缓解：对象存储版本化 + checksum + 在证书中记录哈希
- 篡改 DB：修改 claim 状态
  - 缓解：状态以链上事件为准；DB 仅为索引缓存；审计日志 + 最小权限

### R：Repudiation（抵赖）
- 用户否认提交
  - 缓解：链上 owner 地址 + 可选 EIP-712 声明签名；审计日志记录请求摘要

### I：Information Disclosure（泄露）
- URL 明文泄露（隐私）
  - 缓解：仅上链 urlHash；明文在链下受控；租户隔离与最小访问
- JWT 泄露
  - 缓解：HTTPS、HttpOnly、CSP、token 最小化

### D：Denial of Service（拒绝服务）
- RPC/网关被刷
  - 缓解：限流、WAF、方法级配额、隔离 RPC，仅允许内网访问
- 链节点资源耗尽
  - 缓解：节点池扩容、IO 优化、快照恢复、P2P 连接限制

### E：Elevation of Privilege（提权）
- 租户越权访问他人 claim
  - 缓解：所有查询都以 tenantId + subject 过滤；管理员操作需二次验证
- 签名权限滥用
  - 缓解：Web3Signer key 策略、KMS 权限最小化、审批/双人复核（高等级）

## 4. 安全基线清单
- OIDC：严格校验（iss/aud/exp/nbf/jti）
- Secrets：K8s secret 加密、禁明文 env 输出、最小 RBAC
- NetworkPolicy：RPC 不对公网；服务间白名单通信
- 审计：不可关闭；导出到不可篡改存储（可选）