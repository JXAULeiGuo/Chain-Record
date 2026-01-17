// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title SocialAccountRegistry
 * @dev 用于存储社交账号绑定和验证的合约
 */
contract SocialAccountRegistry {
    enum VerifyLevel {
        UNVERIFIED,
        VERIFIED,
        REVOKED
    }

    struct SocialAccount {
        address owner;
        bytes32 tenantId;
        bytes32 platform;          // e.g., keccak256("BLOG"), keccak256("X")
        bytes32 accountRef;        // accountIdHash
        string accountUrl;
        VerifyLevel verifyLevel;
        bytes32 proofHash;         // 验证证明的 hash
        uint256 verifiedAt;        // 验证时间戳
        uint256 expiresAt;         // 验证过期时间
        uint256 createdAt;
    }

    mapping(bytes32 => SocialAccount) public accounts; // accountId -> SocialAccount
    mapping(address => bytes32[]) public userAccounts;
    mapping(bytes32 => mapping(bytes32 => bytes32[])) public platformAccounts; // tenantId -> platform -> accountIds

    event AccountLinked(
        bytes32 indexed accountId,
        bytes32 indexed tenantId,
        bytes32 indexed platform,
        bytes32 accountRef,
        address owner,
        string accountUrl,
        uint256 timestamp
    );

    event AccountAttested(
        bytes32 indexed accountId,
        VerifyLevel verifyLevel,
        bytes32 proofHash,
        uint256 expiresAt,
        uint256 timestamp
    );

    event AccountRevoked(
        bytes32 indexed accountId,
        uint256 timestamp
    );

    /**
     * @dev 绑定社交账号
     */
    function linkAccount(
        bytes32 tenantId,
        bytes32 platform,
        bytes32 accountRef,
        string calldata accountUrl
    ) external returns (bytes32) {
        bytes32 accountId = keccak256(abi.encodePacked(tenantId, platform, accountRef, block.timestamp));

        SocialAccount storage account = accounts[accountId];
        account.owner = msg.sender;
        account.tenantId = tenantId;
        account.platform = platform;
        account.accountRef = accountRef;
        account.accountUrl = accountUrl;
        account.verifyLevel = VerifyLevel.UNVERIFIED;
        account.createdAt = block.timestamp;

        userAccounts[msg.sender].push(accountId);
        platformAccounts[tenantId][platform].push(accountId);

        emit AccountLinked(
            accountId,
            tenantId,
            platform,
            accountRef,
            msg.sender,
            accountUrl,
            block.timestamp
        );

        return accountId;
    }

    /**
     * @dev 验证社交账号（由 notary 或系统调用）
     */
    function attestAccount(
        bytes32 accountId,
        VerifyLevel verifyLevel,
        bytes32 proofHash,
        uint256 expiresAt
    ) external {
        SocialAccount storage account = accounts[accountId];
        require(account.owner != address(0), "Account does not exist");

        account.verifyLevel = verifyLevel;
        account.proofHash = proofHash;
        account.verifiedAt = block.timestamp;
        account.expiresAt = expiresAt;

        emit AccountAttested(
            accountId,
            verifyLevel,
            proofHash,
            expiresAt,
            block.timestamp
        );
    }

    /**
     * @dev 撤销账号验证
     */
    function revokeAccount(bytes32 accountId) external {
        SocialAccount storage account = accounts[accountId];
        require(account.owner == msg.sender, "Only account owner can revoke");

        account.verifyLevel = VerifyLevel.REVOKED;

        emit AccountRevoked(accountId, block.timestamp);
    }

    /**
     * @dev 获取账号信息
     */
    function getAccount(bytes32 accountId) external view returns (SocialAccount memory) {
        return accounts[accountId];
    }

    /**
     * @dev 获取用户的所有账号
     */
    function getUserAccounts(address user) external view returns (bytes32[] memory) {
        return userAccounts[user];
    }

    /**
     * @dev 获取特定平台的所有账号
     */
    function getPlatformAccounts(bytes32 tenantId, bytes32 platform) 
        external 
        view 
        returns (bytes32[] memory) 
    {
        return platformAccounts[tenantId][platform];
    }
}
