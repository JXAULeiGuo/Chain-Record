// Web3 和区块链交互工具
import { ethers } from 'ethers';

const RPC_URL = process.env.REACT_APP_BESU_RPC_URL || 'http://localhost:8545';
const CHAIN_ID = parseInt(process.env.REACT_APP_CHAIN_ID || '20260116', 10);

export const getProvider = () => {
  return new ethers.JsonRpcProvider(RPC_URL);
};

export const getSigner = async (provider: ethers.Provider) => {
  // TODO: 获取签名者（MetaMask/Web3Modal）
  return null;
};

export const getContractAddress = (type: 'registry' | 'profile' | 'account') => {
  const addresses: Record<string, string> = {
    registry: process.env.REACT_APP_CONTRACT_REGISTRY || '0x',
    profile: process.env.REACT_APP_CONTRACT_PROFILE || '0x',
    account: process.env.REACT_APP_CONTRACT_ACCOUNT || '0x',
  };
  return addresses[type];
};

export const calculateURLHash = (url: string): string => {
  // TODO: 实现 keccak256 hash
  return ethers.id(url);
};

export const calculateContentHash = (content: string): string => {
  // TODO: 实现 SHA256 hash
  return ethers.id(content);
};
