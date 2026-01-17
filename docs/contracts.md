# 合约设计｜LinkChain Registries（Solidity）

## 1. 设计原则
- 链上最小化：尽量只存 hash/索引字段；URL 明文是否上链可配置。
- 可审计：所有状态变化以事件呈现；撤销/替换保留历史链路。
- 幂等：claimId 可链下预计算；合约层拒绝重复 claimId。
- 可升级：建议使用 UUPS 或 Transparent Proxy（生产必须含升级/冻结策略）。
- 最小权限：仅 owner 可 revoke/supersede；Notary 可追加 attestation（独立权限）。

## 2. 数据结构（建议）
### 2.1 枚举
- Status：0=ACTIVE, 1=REVOKED, 2=SUPERSEDED

### 2.2 Claim 结构
Claim {
  bytes32 claimId;
  address owner;
  bytes32 tenantId;          // 多租户可选
  bytes32 platform;          // e.g., keccak256("BLOG")
  bytes32 accountRef;        // accountIdHash 或链下 accountId 的 hash
  bytes32 urlHash;           // keccak256(canonicalUrl)
  bytes32 contentHash;       // sha256(snapshot) 后转 bytes32（或 keccak256）
  uint64  createdAt;         // block.timestamp（或链下记录）
  uint8   status;
}

## 3. 合约清单与接口
### 3.1 ProfileRegistry
- registerProfile(tenantId, userIdHash, metadataURI)
- updateProfile(metadataURI)

事件：
- ProfileRegistered(tenantId, userIdHash, owner, metadataURI)
- ProfileUpdated(tenantId, userIdHash, metadataURI)

### 3.2 SocialAccountRegistry
- linkAccount(tenantId, platform, accountRef, accountUrlHash)
- attestAccount(tenantId, platform, accountRef, proofHash, level, expiresAt)

事件：
- AccountLinked(...)
- AccountAttested(...)

### 3.3 ContentClaimRegistry（核心）
- createClaim(tenantId, platform, accountRef, urlHash, contentHash, extraHash)
- revokeClaim(claimId, reasonHash)
- supersedeClaim(oldClaimId, newClaimId)

事件：
- ClaimCreated(claimId, owner, tenantId, platform, accountRef, urlHash, contentHash, createdAt)
- ClaimRevoked(claimId, owner, reasonHash, revokedAt)
- ClaimSuperseded(oldClaimId, newClaimId, owner, supersededAt)

### 3.4 NotaryAttestation（可选）
- attestClaim(claimId, attestor, attestationHash, level, expiresAt)

事件：
- ClaimAttested(claimId, attestor, attestationHash, level, expiresAt)

## 4. EIP-712（可选：声明签名）
两种模式：
A) 仅链上存证：createClaim 由托管地址发起（Web3Signer/KMS），链上 owner=用户映射地址。
B) 双重声明：用户对结构化声明（URL、hash、平台、账号、nonce）做 EIP-712 签名，链上存 signatureHash 或记录签名者地址映射（更强不可抵赖）。

EIP-712 Domain（建议）：
- name: "LinkChain"
- version: "1"
- chainId: <privateChainId>
- verifyingContract: <ContentClaimRegistryAddress>

Typed Data（建议）：
ClaimTyped(
  bytes32 tenantId,
  bytes32 platform,
  bytes32 accountRef,
  bytes32 urlHash,
  bytes32 contentHash,
  bytes32 extraHash,
  uint256 nonce,
  uint256 issuedAt
)

## 5. 升级与治理（生产要求）
- Proxy Admin（多签）掌控升级；
- Emergency Pause：在发现漏洞时暂停 createClaim/revokeClaim；
- Validator/Notary 权限变更需要链下审批与链上事件记录。

## 6. 安全注意事项
- 重放攻击：nonce + issuedAt；链上存 usedNonces 或使用 EIP-712 digest 唯一性。
- URL 明文：如要隐私，仅存 urlHash，明文放证书/链下。
- 哈希算法一致性：明确 canonicalize 规则与 hash 输出格式（bytes32）。