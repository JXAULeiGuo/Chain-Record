# PRD｜LinkChain BaaS（企业以太坊私网）- 原创链接上链确权 + 个人社交树

## 1. 背景与问题
个人创作者在多个社交媒体/博客平台发布原创内容，但存在：
- “我是谁”与“我控制哪些账号”的证明成本高（身份碎片化）。
- 原创内容的“首发声明/存在性证明”缺乏统一、可验证、可审计的凭证体系。
- 内容链接可能被篡改、页面更新、删除，导致事后举证困难。

本项目提供“企业以太坊私网 BaaS + 上层应用”，对外输出可验证的存证能力：
- 以“URL（原文链接）”为确权对象，上链记录提交时间与签名归属；
- 以“社交树（Social Tree）”组织账号与内容链接，形成个人对外展示与验证入口；
- 输出可导出的“存证证书”（JSON/PDF），支持第三方独立校验。

## 2. 产品目标
### 2.1 核心目标（MVP）
1) 用户在系统中维护社交树（平台/账号/主页链接/验证状态）。
2) 对“原创内容 URL”发起 Claim，上链记录（至少包含：urlHash、contentHash(可选)、owner、platform、accountRef、timestamp）。
3) 提供查询与验证：输入 URL（+可选快照）可检索对应 Claim，并验证链上存在性与签名归属。
4) 提供证书导出：包含链上交易、区块信息、hash 计算规则、签名与校验步骤。

### 2.2 增强目标（Phase 2/3）
- 账号验证与见证：挑战文本验证 / 域名验证 / OAuth（按平台能力）；
- Notary（二次见证）对 Claim 出具 Attestation，提高可采信性；
- 多租户（BaaS）：租户隔离、配额计费、审计报表、密钥轮换与审批；
- 公链锚定：私网 Claim 的 Merkle Root 定期提交公链，提高外部可验证性。

## 3. 用户与场景
### 3.1 用户角色
- Creator（创作者）：维护社交树，提交原创链接 Claim，导出证书对外展示。
- Verifier（验证者/第三方）：输入 URL/证书进行独立校验。
- Tenant Admin（租户管理员）：用户管理、策略配置、审计报表。
- Operator（平台运维）：链网络、签名系统、网关与监控运维。

### 3.2 用户故事（精选）
- 作为创作者，我想绑定我的博客与社媒账号，以便证明这些账号属于我。
- 作为创作者，我想把某篇博客链接做首发声明并上链，拿到可分享的证书链接。
- 作为验证者，我想输入 URL 或证书文件，独立确认该声明的时间与签名归属。
- 作为租户管理员，我想导出审计报表并查看谁在何时提交了哪些声明。

## 4. 功能需求
### 4.1 社交树（Profile & Accounts）
- 创建/更新个人 Profile（展示名、简介、头像、公开页）。
- 绑定社媒账号（platform、handle/accountId、主页 URL、可选 metadata）。
- 账号验证（MVP：挑战文本验证；增强：DNS/.well-known；可选 OAuth）。
- 公开展示页：按平台聚合账号与 Claim 列表（可配置隐私）。

### 4.2 链接确权（Claims）
- 提交 Claim：输入 platform/accountRef/url + 可选内容快照（HTML/PDF/截图）。
- URL 规范化（Canonicalization）：
  - 去除 fragment（#...）
  - 统一 scheme/host 小写
  - 规范 query 参数排序（可配置白名单/黑名单）
- 生成指纹：
  - urlHash = keccak256(canonicalUrl)
  - contentHash = sha256(snapshotBytes)（建议：快照作为证据链增强项）
- 上链写入（事件驱动）：返回 claimId、txHash、blockNumber、timestamp。
- Claim 状态：Active / Revoked / Superseded
- 撤销/更新：保留历史，链上事件不可删除。

### 4.3 验证与证书
- 在线验证 API：输入 URL（+可选快照）返回匹配结果与校验要素。
- 证书导出：JSON（机器可读）+ PDF（人类可读），包含：
  - Claim 基本信息（URL、hash、owner、平台/账号引用）
  - 链上证据（chainId、合约地址、txHash、block、event log、timestamp）
  - 校验步骤与 hash 算法说明
  - 可选：账号验证证明（challenge 截图/抓取证据 hash）

### 4.4 管理与审计（BaaS 必备）
- 多租户：Tenant -> Users -> API Keys（或 OAuth client）
- 配额限流：按租户/应用/Key/方法粒度
- 审计：所有关键操作产生不可抵赖审计日志（who/when/what/where）
- 合规报表导出：按时间、用户、平台、内容维度

## 5. 非功能需求（NFR）
- 安全：OIDC/SAML 登录；最小权限；密钥不出 KMS/HSM；审计全量。
- 可靠性：链节点高可用；RPC 节点可水平扩展；异步上链可重试。
- 性能：提交 Claim 的 API P95 < 500ms（含链提交异步入队），链确认由回调/轮询完成。
- 可观测：指标、日志、链事件追踪贯通；告警与SLO。
- 可扩展：支持新增平台、批量导入、批量验证。

## 6. 约束与假设
- 私网链的“最终性”由 QBFT/IBFT 等 BFT 共识提供；不会像 PoW/PoS 公链那样发生概率性重组。
- “确权”的法律效力需结合地域法与取证流程；产品定位为“技术存证与可验证声明”。

## 7. 里程碑与交付
- Phase 1（MVP）：链网络 + 基础合约 + Claim API + 查询验证 + JSON 证书 + 控制台
- Phase 2：账号验证 + PDF 证书 + Notary Attestation + 审计报表
- Phase 3：多租户BaaS + KMS/HSM 强策略 + 公链锚定 + 计费