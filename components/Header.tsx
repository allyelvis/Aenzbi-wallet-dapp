import React from 'react';
import NetworkSelector from './NetworkSelector';
import { useAppContext } from '../context/AppContext';
import Button from './Button';

const Header: React.FC = () => {
  const { walletAddress, connectWallet, isConnected } = useAppContext();

  return (
    <header className="flex items-center justify-between h-20 px-6 bg-gray-800 border-b border-gray-700">
      <div className="flex items-center">
        {/* Can add page titles here in the future */}
      </div>
      <div className="flex items-center space-x-4">
        <NetworkSelector />
        {isConnected && walletAddress ? (
          <div className="flex items-center space-x-2 bg-gray-700 px-3 py-2 rounded-lg">
            <div className="w-3 h-3 rounded-full bg-green-400"></div>
            <span className="text-sm font-mono text-gray-300">{walletAddress.slice(0,6)}...{walletAddress.slice(-4)}</span>
          </div>
        ) : (
          <Button onClick={connectWallet}>Connect Wallet</Button>
        )}
      </div>
    </header>
  );
};

export default Header;
