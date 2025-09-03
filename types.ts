import { ethers } from 'ethers';

export interface Network {
  id: string;
  name: string;
  rpcUrl: string;
  currency: string;
  chainId: number;
  explorerUrl?: string;
  icon: React.FC<React.SVGProps<SVGSVGElement>>;
}

export interface NFT {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  collectionName?: string;
  contractAddress: string;
  tokenId: string;
  owner?: string;
  mintedAt?: string;
}

export interface Transaction {
  hash: string;
  from: string;
  to: string;
  value: string; // in wei
  blockNumber: number;
  timestamp: string; // ISO string
  status?: 'Completed' | 'Pending' | 'Failed';
  nonce: number;
}