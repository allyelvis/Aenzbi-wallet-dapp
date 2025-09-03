
import React, { useState, useRef, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { Network } from '../types';
import { ChevronDownIcon, PlusIcon } from './icons/UiIcons';
import Modal from './Modal';
import { EthereumIcon } from './icons/NetworkIcons';

const NetworkSelector: React.FC = () => {
  const { networks, setNetworks, selectedNetwork, setSelectedNetwork } = useAppContext();
  const [isOpen, setIsOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [newNetworkName, setNewNetworkName] = useState('');
  const [newNetworkRpc, setNewNetworkRpc] = useState('');
  const [newNetworkChainId, setNewNetworkChainId] = useState('');
  const [newNetworkCurrency, setNewNetworkCurrency] = useState('');

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAddNetwork = () => {
    if (newNetworkName && newNetworkRpc && newNetworkCurrency && newNetworkChainId) {
        const newNetwork: Network = {
            id: `custom-${newNetworkName.toLowerCase().replace(/\s/g, '-')}`,
            name: newNetworkName,
            rpcUrl: newNetworkRpc,
            currency: newNetworkCurrency,
            chainId: parseInt(newNetworkChainId, 10),
            icon: EthereumIcon, // Default icon for custom networks
        };
        setNetworks([...networks, newNetwork]);
        setSelectedNetwork(newNetwork);
        setIsModalOpen(false);
        setIsOpen(false);
        setNewNetworkName('');
        setNewNetworkRpc('');
        setNewNetworkChainId('');
        setNewNetworkCurrency('');
    }
  };

  const SelectedNetworkIcon = selectedNetwork.icon;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 bg-gray-700 px-3 py-2 rounded-lg text-sm font-medium text-gray-100 hover:bg-gray-600 transition-colors"
      >
        <SelectedNetworkIcon className="w-5 h-5" />
        <span>{selectedNetwork.name}</span>
        <ChevronDownIcon className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-gray-800 border border-gray-700 rounded-lg shadow-lg z-10">
          <ul className="py-1">
            {networks.map((network) => {
              const Icon = network.icon;
              return (
                <li key={network.id}>
                  <button
                    onClick={() => {
                      setSelectedNetwork(network);
                      setIsOpen(false);
                    }}
                    className="w-full flex items-center px-4 py-2 text-sm text-gray-200 hover:bg-gray-700"
                  >
                    <Icon className="w-5 h-5 mr-3" />
                    {network.name}
                  </button>
                </li>
              );
            })}
             <li>
              <button
                onClick={() => setIsModalOpen(true)}
                className="w-full flex items-center px-4 py-2 text-sm text-brand-secondary hover:bg-gray-700 mt-1 border-t border-gray-700"
              >
                <PlusIcon className="w-5 h-5 mr-3" />
                Add Custom Network
              </button>
            </li>
          </ul>
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Custom Network">
          <div className="space-y-4">
            <div>
              <label htmlFor="netName" className="block text-sm font-medium text-gray-300">Network Name</label>
              <input type="text" id="netName" value={newNetworkName} onChange={e => setNewNetworkName(e.target.value)} className="mt-1 block w-full bg-gray-900 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-brand-primary focus:border-brand-primary sm:text-sm" placeholder="e.g., My Private Net" />
            </div>
            <div>
              <label htmlFor="rpcUrl" className="block text-sm font-medium text-gray-300">RPC URL</label>
              <input type="text" id="rpcUrl" value={newNetworkRpc} onChange={e => setNewNetworkRpc(e.target.value)} className="mt-1 block w-full bg-gray-900 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-brand-primary focus:border-brand-primary sm:text-sm" placeholder="https://..." />
            </div>
            <div>
              <label htmlFor="chainId" className="block text-sm font-medium text-gray-300">Chain ID</label>
              <input type="number" id="chainId" value={newNetworkChainId} onChange={e => setNewNetworkChainId(e.target.value)} className="mt-1 block w-full bg-gray-900 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-brand-primary focus:border-brand-primary sm:text-sm" placeholder="e.g., 97" />
            </div>
             <div>
              <label htmlFor="currency" className="block text-sm font-medium text-gray-300">Currency Symbol</label>
              <input type="text" id="currency" value={newNetworkCurrency} onChange={e => setNewNetworkCurrency(e.target.value)} className="mt-1 block w-full bg-gray-900 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-brand-primary focus:border-brand-primary sm:text-sm" placeholder="e.g., MYETH" />
            </div>
            <div className="flex justify-end pt-2">
                 <button onClick={handleAddNetwork} className="bg-brand-primary text-white px-4 py-2 rounded-lg hover:bg-brand-secondary transition-colors text-sm font-medium">Add Network</button>
            </div>
          </div>
      </Modal>
    </div>
  );
};

export default NetworkSelector;
