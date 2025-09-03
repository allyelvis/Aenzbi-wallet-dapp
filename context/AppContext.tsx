import React, { createContext, useState, useContext, ReactNode, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { Network, NFT } from '../types';
import { DEFAULT_NETWORKS } from '../constants';

// Declare window.ethereum for TypeScript
declare global {
  interface Window {
    ethereum?: any;
  }
}

interface AppContextType {
  networks: Network[];
  setNetworks: React.Dispatch<React.SetStateAction<Network[]>>;
  selectedNetwork: Network;
  setSelectedNetwork: React.Dispatch<React.SetStateAction<Network>>;
  nfts: NFT[];
  addNft: (nft: Omit<NFT, 'id' | 'contractAddress' | 'tokenId'>) => void;
  walletAddress: string | null;
  balance: string;
  connectWallet: () => Promise<void>;
  provider: ethers.BrowserProvider | null;
  isConnected: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppContextProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [networks, setNetworks] = useState<Network[]>(DEFAULT_NETWORKS);
  const [selectedNetwork, setSelectedNetwork] = useState<Network>(networks[0]);
  const [nfts, setNfts] = useState<NFT[]>([]);
  
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<string>('0.0');
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  
  const isConnected = !!walletAddress;

  const connectWallet = useCallback(async () => {
    if (!window.ethereum) {
      alert("Please install a Web3 wallet like MetaMask!");
      return;
    }
    try {
      const browserProvider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await browserProvider.send("eth_requestAccounts", []);
      
      if (accounts.length > 0) {
        setWalletAddress(accounts[0]);
        setProvider(browserProvider);
        
        const network = await browserProvider.getNetwork();
        if (BigInt(selectedNetwork.chainId) !== network.chainId) {
          try {
            await window.ethereum.request({
              method: 'wallet_switchEthereumChain',
              params: [{ chainId: `0x${selectedNetwork.chainId.toString(16)}` }],
            });
          } catch (switchError: any) {
            if (switchError.code === 4902) {
              try {
                await window.ethereum.request({
                  method: 'wallet_addEthereumChain',
                  params: [
                    {
                      chainId: `0x${selectedNetwork.chainId.toString(16)}`,
                      chainName: selectedNetwork.name,
                      rpcUrls: [selectedNetwork.rpcUrl],
                      nativeCurrency: { name: selectedNetwork.currency, symbol: selectedNetwork.currency, decimals: 18 },
                      blockExplorerUrls: [selectedNetwork.explorerUrl],
                    },
                  ],
                });
              } catch (addError) { console.error("Failed to add chain", addError); }
            } else { console.error("Failed to switch chain", switchError); }
          }
        }
      }
    } catch (error) {
      console.error("Error connecting wallet:", error);
    }
  }, [selectedNetwork]);

  useEffect(() => {
    const fetchBalance = async () => {
      if (walletAddress && provider) {
        try {
          const balanceInWei = await provider.getBalance(walletAddress);
          setBalance(ethers.formatEther(balanceInWei));
        } catch (error) {
          console.error("Failed to fetch balance:", error);
          setBalance('0.0');
        }
      }
    };
    fetchBalance();
  }, [walletAddress, provider, selectedNetwork]);

  useEffect(() => {
    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length > 0) {
        setWalletAddress(accounts[0]);
      } else {
        setWalletAddress(null);
        setBalance('0.0');
        setProvider(null);
      }
    };

    const handleChainChanged = () => { window.location.reload(); };
    
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);
    }
    
    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, []);

  const addNft = (nftData: Omit<NFT, 'id' | 'contractAddress' | 'tokenId' | 'owner'>) => {
    const newNft: NFT = {
      ...nftData,
      id: `custom-${Date.now()}`,
      contractAddress: '0xSIMULATED_CONTRACT_ADDRESS',
      tokenId: `${Date.now()}`,
      owner: walletAddress || '0xUNKNOWN',
    };
    setNfts(prevNfts => [newNft, ...prevNfts]);
  };

  const value = {
    networks,
    setNetworks,
    selectedNetwork,
    setSelectedNetwork,
    nfts: [], // NFTs are now fetched in the Marketplace component
    addNft,
    walletAddress,
    balance,
    connectWallet,
    provider,
    isConnected,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppContextProvider');
  }
  return context;
};
