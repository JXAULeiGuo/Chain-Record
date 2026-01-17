// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title ContentClaimRegistry
 * @dev 核心合约：存储原创链接确权声明的合约
 */
contract ContentClaimRegistry {
    enum ClaimStatus {
        ACTIVE,
        REVOKED,
        SUPERSEDED
    }

    struct Claim {
        bytes32 claimId;
        address owner;
        bytes32 tenantId;
        bytes32 platform;           // e.g., keccak256("BLOG")
        bytes32 accountRef;         // accountIdHash
        bytes32 urlHash;            // keccak256(canonicalUrl)
        bytes32 contentHash;        // sha256(snapshot)
        bytes32 extraHash;          // 预留扩展 hash
        uint64 createdAt;           // block.timestamp
        uint8 status;               // ClaimStatus
    }

    struct ClaimEvent {
        bytes32 claimId;
        address owner;
        bytes32 tenantId;
        bytes32 platform;
        bytes32 accountRef;
        bytes32 urlHash;
        bytes32 contentHash;
        uint64 createdAt;
    }

    mapping(bytes32 => Claim) public claims; // claimId -> Claim
    mapping(bytes32 => bytes32) public claimsByUrlHash; // urlHash -> claimId（最新的）
    mapping(address => bytes32[]) public userClaims;
    mapping(bytes32 => bytes32[]) public revisionChain; // claimId -> [oldClaimId, ...]（历史链）

    event ClaimCreated(
        bytes32 indexed claimId,
        address indexed owner,
        bytes32 indexed tenantId,
        bytes32 platform,
        bytes32 accountRef,
        bytes32 urlHash,
        bytes32 contentHash,
        uint64 createdAt
    );

    event ClaimRevoked(
        bytes32 indexed claimId,
        address indexed owner,
        bytes32 reasonHash,
        uint256 timestamp
    );

    event ClaimSuperseded(
        bytes32 indexed oldClaimId,
        bytes32 indexed newClaimId,
        address indexed owner,
        uint256 timestamp
    );

    /**
     * @dev 提交新的声明
     */
    function createClaim(
        bytes32 tenantId,
        bytes32 platform,
        bytes32 accountRef,
        bytes32 urlHash,
        bytes32 contentHash,
        bytes32 extraHash
    ) external returns (bytes32) {
        // 生成 claimId（链上计算）
        bytes32 claimId = keccak256(
            abi.encodePacked(
                msg.sender,
                tenantId,
                platform,
                accountRef,
                urlHash,
                block.timestamp
            )
        );

        // 防止重复提交
        require(claims[claimId].owner == address(0), "Claim already exists");

        // 创建 Claim 记录
        Claim storage claim = claims[claimId];
        claim.claimId = claimId;
        claim.owner = msg.sender;
        claim.tenantId = tenantId;
        claim.platform = platform;
        claim.accountRef = accountRef;
        claim.urlHash = urlHash;
        claim.contentHash = contentHash;
        claim.extraHash = extraHash;
        claim.createdAt = uint64(block.timestamp);
        claim.status = uint8(ClaimStatus.ACTIVE);

        // 记录用户的声明
        userClaims[msg.sender].push(claimId);

        // 更新 URL Hash 索引（指向最新的声明）
        bytes32 oldClaimId = claimsByUrlHash[urlHash];
        if (oldClaimId != bytes32(0)) {
            // 保存历史链
            revisionChain[claimId].push(oldClaimId);
        }
        claimsByUrlHash[urlHash] = claimId;

        emit ClaimCreated(
            claimId,
            msg.sender,
            tenantId,
            platform,
            accountRef,
            urlHash,
            contentHash,
            uint64(block.timestamp)
        );

        return claimId;
    }

    /**
     * @dev 撤销声明
     */
    function revokeClaim(bytes32 claimId, bytes32 reasonHash) external {
        Claim storage claim = claims[claimId];
        require(claim.owner == msg.sender, "Only claim owner can revoke");
        require(claim.status == uint8(ClaimStatus.ACTIVE), "Claim is not active");

        claim.status = uint8(ClaimStatus.REVOKED);

        emit ClaimRevoked(claimId, msg.sender, reasonHash, block.timestamp);
    }

    /**
     * @dev 替换声明（新声明替代旧声明）
     */
    function supersedeClaim(bytes32 oldClaimId, bytes32 newClaimId) external {
        Claim storage oldClaim = claims[oldClaimId];
        Claim storage newClaim = claims[newClaimId];

        require(oldClaim.owner == msg.sender, "Only old claim owner can supersede");
        require(newClaim.owner == msg.sender, "New claim must be owned by same user");
        require(oldClaim.status == uint8(ClaimStatus.ACTIVE), "Old claim is not active");
        require(newClaim.status == uint8(ClaimStatus.ACTIVE), "New claim must be active");

        oldClaim.status = uint8(ClaimStatus.SUPERSEDED);

        // 添加到修订历史链
        revisionChain[newClaimId].push(oldClaimId);

        // 更新 URL Hash 索引
        claimsByUrlHash[oldClaim.urlHash] = newClaimId;

        emit ClaimSuperseded(oldClaimId, newClaimId, msg.sender, block.timestamp);
    }

    /**
     * @dev 获取声明详情
     */
    function getClaim(bytes32 claimId) external view returns (Claim memory) {
        return claims[claimId];
    }

    /**
     * @dev 根据 URL Hash 获取最新声明
     */
    function getClaimByUrlHash(bytes32 urlHash) external view returns (Claim memory) {
        bytes32 claimId = claimsByUrlHash[urlHash];
        return claims[claimId];
    }

    /**
     * @dev 获取用户的所有声明
     */
    function getUserClaims(address user) external view returns (bytes32[] memory) {
        return userClaims[user];
    }

    /**
     * @dev 获取声明的修订历史
     */
    function getRevisionChain(bytes32 claimId) external view returns (bytes32[] memory) {
        return revisionChain[claimId];
    }

    /**
     * @dev 验证签名（可选：支持 EIP-712）
     */
    function verifyClaim(bytes32 claimId) external view returns (bool) {
        Claim storage claim = claims[claimId];
        return claim.status == uint8(ClaimStatus.ACTIVE);
    }
}
