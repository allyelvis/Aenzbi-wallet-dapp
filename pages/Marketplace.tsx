
import React, { useState, useEffect } from 'react';
import * as ReactRouterDom from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { NFT } from '../types';
import { ImageIcon, SpinnerIcon } from '../components/icons/UiIcons';
import Button from '../components/Button';
import { getNftsForOwner } from '../services/blockchainService';

const NftCard: React.FC<{ nft: NFT }> = ({ nft }) => (
  <div className="bg-gray-800 border border-gray-700 rounded-lg overflow-hidden shadow-lg transform hover:-translate-y-1 transition-transform duration-300 group">
    <div className="overflow-hidden aspect-square">
        <img src={nft.imageUrl} alt={nft.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
    </div>
    <div className="p-4">
      <h3 className="text-lg font-semibold text-white truncate">{nft.name}</h3>
      <p className="text-sm text-gray-400 mt-1 h-10 overflow-hidden">{nft.description}</p>
      <div className="mt-4 pt-4 border-t border-gray-700">
        <p className="text-xs text-gray-500">Collection</p>
        <p className="text-sm font-semibold text-brand-secondary truncate">{nft.collectionName}</p>
      </div>
    </div>
  </div>
);

const Marketplace: React.FC = () => {
  const { isConnected, walletAddress, selectedNetwork } = useAppContext();
  const [nfts, setNfts] = useState<NFT[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchNfts = async () => {
        if (isConnected && walletAddress) {
            setIsLoading(true);
            const userNfts = await getNftsForOwner(walletAddress, selectedNetwork.name);
            setNfts(userNfts);
            setIsLoading(false);
        }
    }
    fetchNfts();
  }, [isConnected, walletAddress, selectedNetwork]);

  if (!isConnected) {
    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-white">My NFT Collection</h1>
            <div className="text-center py-20 bg-gray-800 rounded-lg border-2 border-dashed border-gray-700">
                <ImageIcon className="w-20 h-20 mx-auto text-gray-600" />
                <h2 className="mt-4 text-xl font-semibold text-white">Connect Your Wallet</h2>
                <p className="mt-1 text-gray-400">Connect your wallet to see your NFT collection.</p>
            </div>
        </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">My NFT Collection (Simulated)</h1>
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
            <SpinnerIcon className="w-12 h-12 text-brand-secondary" />
        </div>
      ) : nfts.length === 0 ? (
        <div className="text-center py-20 bg-gray-800 rounded-lg border-2 border-dashed border-gray-700">
          <ImageIcon className="w-20 h-20 mx-auto text-gray-600" />
          <h2 className="mt-4 text-xl font-semibold text-white">Your Collection is Empty</h2>
          <p className="mt-1 text-gray-400">Mint your first masterpiece or acquire an NFT to see it here.</p>
          <ReactRouterDom.Link to="/nft-generator" className="mt-6 inline-block">
            <Button>Create a new NFT</Button>
          </ReactRouterDom.Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {nfts.map((nft) => (
            <NftCard key={nft.id} nft={nft} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Marketplace;
