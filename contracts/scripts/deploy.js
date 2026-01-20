const hre = require("hardhat");

async function main() {
  console.log("Deploying LinkChain smart contracts...");
  
  // 获取部署账户
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await hre.ethers.provider.getBalance(deployer.address)).toString());

  // 部署 ProfileRegistry
  console.log("\n1. Deploying ProfileRegistry...");
  const ProfileRegistry = await hre.ethers.getContractFactory("ProfileRegistry");
  const profileRegistry = await ProfileRegistry.deploy();
  await profileRegistry.waitForDeployment();
  console.log("✓ ProfileRegistry deployed to:", await profileRegistry.getAddress());

  // 部署 SocialAccountRegistry
  console.log("\n2. Deploying SocialAccountRegistry...");
  const SocialAccountRegistry = await hre.ethers.getContractFactory("SocialAccountRegistry");
  const socialAccountRegistry = await SocialAccountRegistry.deploy();
  await socialAccountRegistry.waitForDeployment();
  console.log("✓ SocialAccountRegistry deployed to:", await socialAccountRegistry.getAddress());

  // 部署 ContentClaimRegistry
  console.log("\n3. Deploying ContentClaimRegistry...");
  const ContentClaimRegistry = await hre.ethers.getContractFactory("ContentClaimRegistry");
  const contentClaimRegistry = await ContentClaimRegistry.deploy();
  await contentClaimRegistry.waitForDeployment();
  console.log("✓ ContentClaimRegistry deployed to:", await contentClaimRegistry.getAddress());

  // 保存部署地址
  const deploymentAddresses = {
    profileRegistry: await profileRegistry.getAddress(),
    socialAccountRegistry: await socialAccountRegistry.getAddress(),
    contentClaimRegistry: await contentClaimRegistry.getAddress(),
    deploymentBlock: await hre.ethers.provider.getBlockNumber(),
    chainId: (await hre.ethers.provider.getNetwork()).chainId,
    timestamp: new Date().toISOString(),
  };

  console.log("\n" + "=".repeat(50));
  console.log("Deployment Summary:");
  console.log("=".repeat(50));
  console.log(JSON.stringify(deploymentAddresses, null, 2));

  // 保存到文件
  const fs = require("fs");
  fs.writeFileSync(
    "./deployment.json",
    JSON.stringify(deploymentAddresses, null, 2)
  );
  console.log("\n✓ Deployment addresses saved to deployment.json");

  // 验证合约
  console.log("\n" + "=".repeat(50));
  console.log("Contract Verification:");
  console.log("=".repeat(50));
  console.log(`ProfileRegistry: ${await profileRegistry.getAddress()}`);
  console.log(`SocialAccountRegistry: ${await socialAccountRegistry.getAddress()}`);
  console.log(`ContentClaimRegistry: ${await contentClaimRegistry.getAddress()}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
