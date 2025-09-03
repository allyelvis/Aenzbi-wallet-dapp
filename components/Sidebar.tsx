
import React from 'react';
import * as ReactRouterDom from 'react-router-dom';
import { WalletIcon, CompassIcon, ImageIcon, StoreIcon, CodeIcon } from './icons/UiIcons';

const NavItem: React.FC<{ to: string; icon: React.ReactNode; label: string }> = ({ to, icon, label }) => {
  const baseClasses = "flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200";
  const inactiveClasses = "text-gray-300 hover:bg-gray-700 hover:text-white";
  const activeClasses = "bg-brand-primary text-white";

  return (
    <ReactRouterDom.NavLink
      to={to}
      className={({ isActive }) => `${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}
    >
      <span className="mr-3">{icon}</span>
      {label}
    </ReactRouterDom.NavLink>
  );
};

const Sidebar: React.FC = () => {
  return (
    <div className="flex flex-col w-64 bg-gray-800 border-r border-gray-700">
      <div className="flex items-center justify-center h-20 border-b border-gray-700">
        <h1 className="text-2xl font-bold text-white tracking-wider">
          <span className="text-brand-secondary">A</span>enzbi
        </h1>
      </div>
      <nav className="flex-1 px-4 py-6 space-y-2">
        <NavItem to="/wallet" icon={<WalletIcon className="w-6 h-6" />} label="Wallet" />
        <NavItem to="/explorer" icon={<CompassIcon className="w-6 h-6" />} label="Explorer" />
        <NavItem to="/nft-generator" icon={<ImageIcon className="w-6 h-6" />} label="NFT Generator" />
        <NavItem to="/marketplace" icon={<StoreIcon className="w-6 h-6" />} label="Marketplace" />
        <NavItem to="/developer" icon={<CodeIcon className="w-6 h-6" />} label="Developer" />
      </nav>
      <div className="px-4 py-4 border-t border-gray-700 text-center text-xs text-gray-500">
        <p>Created by</p>
        <p className="font-semibold text-gray-400">Ally Elvis Nzeyimana</p>
      </div>
    </div>
  );
};

export default Sidebar;
