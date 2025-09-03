import { Network } from './types';
import { EthereumIcon, PolygonIcon } from './components/icons/NetworkIcons';

export const DEFAULT_NETWORKS: Network[] = [
  {
    id: 'ethereum-sepolia',
    name: 'Sepolia Testnet',
    rpcUrl: 'https://rpc.sepolia.org',
    currency: 'ETH',
    icon: EthereumIcon,
    chainId: 11155111,
    explorerUrl: 'https://sepolia.etherscan.io',
  },
  {
    id: 'polygon-amoy',
    name: 'Polygon Amoy',
    rpcUrl: 'https://rpc-amoy.polygon.technology',
    currency: 'MATIC',
    icon: PolygonIcon,
    chainId: 80002,
    explorerUrl: 'https://www.oklink.com/amoy',
  },
];
