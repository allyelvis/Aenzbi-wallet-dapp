import React, { useState } from 'react';
import { ethers } from 'ethers';
import { useAppContext } from '../context/AppContext';
import Card from '../components/Card';
import Button from '../components/Button';
import { summarizeBlockchainData } from '../services/geminiService';
import { getBlockDetails, getTransactionDetails } from '../services/blockchainService';
import { SpinnerIcon } from '../components/icons/UiIcons';


const Explorer: React.FC = () => {
  const { provider, selectedNetwork } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResult, setSearchResult] = useState<React.ReactNode | null>(null);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!searchTerm || !provider) {
        setError("Please connect your wallet and enter a search term.");
        return;
    }
    setIsLoading(true);
    setSearchResult(null);
    setAiSummary(null);
    setError(null);

    try {
      let resultData: object | null = null;
      // Tx Hash
      if (searchTerm.startsWith('0x') && searchTerm.length === 66) {
        const tx = await getTransactionDetails(searchTerm, provider);
        if (tx) {
          resultData = {
              type: "Transaction",
              hash: tx.hash,
              blockNumber: tx.blockNumber,
              from: tx.from,
              to: tx.to,
              value: `${ethers.formatEther(tx.value)} ${selectedNetwork.currency}`,
          };
          setSearchResult(
            <Card title={`Transaction Details`}>
              <div className="space-y-2 font-mono text-sm break-words">
                <p><span className="text-gray-400">Hash:</span> <a href={`${selectedNetwork.explorerUrl}/tx/${tx.hash}`} target="_blank" rel="noopener noreferrer" className="text-white hover:text-brand-secondary">{tx.hash}</a></p>
                <p><span className="text-gray-400">Block:</span> <span className="text-white">{tx.blockNumber}</span></p>
                <p><span className="text-gray-400">From:</span> <span className="text-white">{tx.from}</span></p>
                <p><span className="text-gray-400">To:</span> <span className="text-white">{tx.to}</span></p>
                <p><span className="text-gray-400">Value:</span> <span className="text-white">{ethers.formatEther(tx.value)} {selectedNetwork.currency}</span></p>
              </div>
            </Card>
          );
        }
      } 
      // Block Number
      else if (!isNaN(Number(searchTerm))) {
        const block = await getBlockDetails(Number(searchTerm), provider);
        if (block) {
          resultData = {
            type: "Block",
            blockNumber: block.number,
            timestamp: new Date(block.timestamp * 1000).toLocaleString(),
            transactions: block.transactions.length,
            gasUsed: block.gasUsed.toString(),
            blockHash: block.hash,
          };
          setSearchResult(
            <Card title={`Block #${searchTerm}`}>
              <div className="space-y-2 font-mono text-sm break-words">
                <p><span className="text-gray-400">Timestamp:</span> <span className="text-white">{new Date(block.timestamp * 1000).toLocaleString()}</span></p>
                <p><span className="text-gray-400">Transactions:</span> <span className="text-white">{block.transactions.length}</span></p>
                <p><span className="text-gray-400">Gas Used:</span> <span className="text-white">{block.gasUsed.toString()}</span></p>
                <p><span className="text-gray-400">Block Hash:</span> <a href={`${selectedNetwork.explorerUrl}/block/${block.number}`} target="_blank" rel="noopener noreferrer" className="text-white hover:text-brand-secondary">{block.hash}</a></p>
              </div>
            </Card>
          );
        }
      } else {
        setError("Invalid input. Please enter a valid transaction hash (66 chars) or block number.");
      }
      
      if(resultData) {
        setIsAiLoading(true);
        const summary = await summarizeBlockchainData(resultData);
        setAiSummary(summary);
        setIsAiLoading(false);
      } else if (!error) {
        setError("No results found for your search term.");
      }

    } catch (e) {
        console.error("Search failed:", e);
        setError("An error occurred during the search.");
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Blockchain Explorer</h1>
      <Card>
        <div className="flex space-x-2">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Search by Txn Hash / Block"
            className="flex-grow bg-gray-900 border border-gray-600 rounded-lg shadow-sm py-2 px-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent"
          />
          <Button onClick={handleSearch} isLoading={isLoading} disabled={!provider}>Search</Button>
        </div>
        {!provider && <p className="text-xs text-yellow-400 mt-2">Connect your wallet to use the explorer.</p>}
      </Card>
      <div className="mt-6 grid grid-cols-1 gap-6">
        {isLoading && <p className="text-center text-gray-300">Searching the blockchain...</p>}
        {error && <p className="text-red-400 text-center">{error}</p>}
        {searchResult}
        {isAiLoading && (
            <Card>
                <div className="flex items-center justify-center text-gray-400">
                    <SpinnerIcon className="w-6 h-6 mr-2" />
                    <span>Gemini is summarizing the data...</span>
                </div>
            </Card>
        )}
        {aiSummary && !isAiLoading && (
            <Card title="AI Summary">
                <p className="text-gray-300 whitespace-pre-wrap">{aiSummary}</p>
                 <p className="text-xs text-gray-500 mt-4 text-right">Powered by Gemini</p>
            </Card>
        )}
      </div>
    </div>
  );
};

export default Explorer;
