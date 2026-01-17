// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title ProfileRegistry
 * @dev 用于存储用户个人资料的合约
 */
contract ProfileRegistry {
    struct Profile {
        address owner;
        bytes32 tenantId;
        bytes32 userIdHash;
        string metadataURI;
        uint256 createdAt;
        uint256 updatedAt;
    }

    mapping(bytes32 => Profile) public profiles; // profileId -> Profile
    mapping(address => bytes32[]) public userProfiles;

    event ProfileRegistered(
        bytes32 indexed profileId,
        bytes32 indexed tenantId,
        bytes32 indexed userIdHash,
        address owner,
        string metadataURI,
        uint256 timestamp
    );

    event ProfileUpdated(
        bytes32 indexed profileId,
        string metadataURI,
        uint256 timestamp
    );

    /**
     * @dev 注册一个新的用户资料
     */
    function registerProfile(
        bytes32 tenantId,
        bytes32 userIdHash,
        string calldata metadataURI
    ) external returns (bytes32) {
        bytes32 profileId = keccak256(abi.encodePacked(tenantId, userIdHash, block.timestamp));
        
        Profile storage profile = profiles[profileId];
        profile.owner = msg.sender;
        profile.tenantId = tenantId;
        profile.userIdHash = userIdHash;
        profile.metadataURI = metadataURI;
        profile.createdAt = block.timestamp;
        profile.updatedAt = block.timestamp;

        userProfiles[msg.sender].push(profileId);

        emit ProfileRegistered(
            profileId,
            tenantId,
            userIdHash,
            msg.sender,
            metadataURI,
            block.timestamp
        );

        return profileId;
    }

    /**
     * @dev 更新用户资料
     */
    function updateProfile(
        bytes32 profileId,
        string calldata metadataURI
    ) external {
        Profile storage profile = profiles[profileId];
        require(profile.owner == msg.sender, "Only profile owner can update");

        profile.metadataURI = metadataURI;
        profile.updatedAt = block.timestamp;

        emit ProfileUpdated(profileId, metadataURI, block.timestamp);
    }

    /**
     * @dev 获取用户资料
     */
    function getProfile(bytes32 profileId) external view returns (Profile memory) {
        return profiles[profileId];
    }

    /**
     * @dev 获取用户的所有资料
     */
    function getUserProfiles(address user) external view returns (bytes32[] memory) {
        return userProfiles[user];
    }
}
