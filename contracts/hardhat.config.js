require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    localhost: {
      url: "http://127.0.0.1:8545",
      // Besu dev 网络中的默认账户（初始 ETH 余额充足）
      accounts: [
        "0x8f2a55949038a9610f50fb23b5883af3b4ecb3c3bb792cbee7e64db7924e2c9e", // Account 0 (Miner)
        "0xc87509a1c067bbde78beb793e6fa76530b6382a4c0241cacb1e7834934ff493f", // Account 1
        "0xf2f48ee19680706196e2e339e5da3491186e0c4c5030670656b0e0164837257d", // Account 2
      ],
    },
    besu: {
      url: process.env.BESU_RPC_URL || "http://localhost:8545",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [
        "0x8f2a55949038a9610f50fb23b5883af3b4ecb3c3bb792cbee7e64db7924e2c9e",
      ],
    },
  },
  paths: {
    sources: "./src",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts",
  },
  mocha: {
    timeout: 40000,
  },
};
