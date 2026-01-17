const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Deploying LinkChain smart contracts...");

  try {
    // 获取部署者账户
    const [signer] = await hre.ethers.getSigners();
    console.log("Deploying with account:", signer.address);

    const contracts = {
      profileRegistry: null,
      socialAccountRegistry: null,
      contentClaimRegistry: null,
    };

    // 部署 ProfileRegistry
    console.log("\n1. Deploying ProfileRegistry...");
    const ProfileRegistry = await hre.ethers.getContractFactory("ProfileRegistry");
    const profileRegistry = await ProfileRegistry.deploy();
    // 不等待，直接使用地址
    const profileRegistryAddr = profileRegistry.target || profileRegistry.address;
    console.log("✓ ProfileRegistry deployed to:", profileRegistryAddr);
    contracts.profileRegistry = profileRegistryAddr;

    // 部署 SocialAccountRegistry
    console.log("\n2. Deploying SocialAccountRegistry...");
    const SocialAccountRegistry = await hre.ethers.getContractFactory("SocialAccountRegistry");
    const socialAccountRegistry = await SocialAccountRegistry.deploy();
    const socialAccountRegistryAddr = socialAccountRegistry.target || socialAccountRegistry.address;
    console.log("✓ SocialAccountRegistry deployed to:", socialAccountRegistryAddr);
    contracts.socialAccountRegistry = socialAccountRegistryAddr;

    // 部署 ContentClaimRegistry
    console.log("\n3. Deploying ContentClaimRegistry...");
    const ContentClaimRegistry = await hre.ethers.getContractFactory("ContentClaimRegistry");
    const contentClaimRegistry = await ContentClaimRegistry.deploy();
    const contentClaimRegistryAddr = contentClaimRegistry.target || contentClaimRegistry.address;
    console.log("✓ ContentClaimRegistry deployed to:", contentClaimRegistryAddr);
    contracts.contentClaimRegistry = contentClaimRegistryAddr;

    // 保存部署地址
    const deploymentAddresses = {
      ...contracts,
      timestamp: new Date().toISOString(),
      network: "localhost",
      chainId: 20260116,
    };

    console.log("\n" + "=".repeat(50));
    console.log("Deployment Summary:");
    console.log("=".repeat(50));
    console.log(JSON.stringify(deploymentAddresses, null, 2));

    // 保存到文件
    const deploymentPath = path.join(__dirname, "../deployment.json");
    fs.writeFileSync(deploymentPath, JSON.stringify(deploymentAddresses, null, 2));
    console.log("\n✓ Deployment addresses saved to deployment.json");

  } catch (error) {
    console.error("Deployment failed:", error.message);
    process.exit(1);
  }
}

main();
