import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { useAppContext } from '../context/AppContext';
import { Transaction } from '../types';
import Card from '../components/Card';
import { getTransactionHistory } from '../services/blockchainService';
import { ClipboardIcon, CheckIcon } from '../components/icons/UiIcons';

const Wallet: React.FC = () => {
    const { balance, selectedNetwork, walletAddress, isConnected } = useAppContext();
    const [copiedAddress, setCopiedAddress] = useState(false);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [isLoadingTx, setIsLoadingTx] = useState(false);

    useEffect(() => {
        const fetchTransactions = async () => {
            if (walletAddress) {
                setIsLoadingTx(true);
                setTransactions([]);
                const txs = await getTransactionHistory(walletAddress, selectedNetwork.name);
                setTransactions(txs);
                setIsLoadingTx(false);
            }
        };

        fetchTransactions();
    }, [walletAddress, selectedNetwork]);

    const handleCopyAddress = () => {
        if (walletAddress) {
            navigator.clipboard.writeText(walletAddress);
            setCopiedAddress(true);
            setTimeout(() => setCopiedAddress(false), 2000);
        }
    };

    const getStatusColor = (status: Transaction['status']) => {
        switch (status) {
            case 'Completed': return 'text-green-400';
            case 'Pending': return 'text-yellow-400';
            case 'Failed': return 'text-red-400';
            default: return 'text-gray-400';
        }
    };

    if (!isConnected || !walletAddress) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center">
                <h1 className="text-3xl font-bold text-white">Wallet Dashboard</h1>
                <p className="mt-4 text-gray-400">Please connect your wallet to view your assets and transaction history.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-white">Wallet Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="md:col-span-3">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center h-full">
                        <div>
                            <p className="text-sm text-gray-400">Total Balance</p>
                            <p className="text-4xl font-bold text-white mt-1">{parseFloat(balance).toFixed(4)} <span className="text-2xl text-gray-300">{selectedNetwork.currency}</span></p>
                        </div>
                        <div className="mt-6 md:mt-0 md:text-right">
                            <p className="text-sm text-gray-400">Wallet Address</p>
                            <div className="flex items-center space-x-2 mt-1">
                                <p className="text-lg font-mono text-gray-200 break-all">{walletAddress}</p>
                                <button onClick={handleCopyAddress} className="text-gray-400 hover:text-white transition-colors" aria-label="Copy wallet address">
                                    {copiedAddress ? <CheckIcon className="w-5 h-5 text-green-400"/> : <ClipboardIcon className="w-5 h-5"/>}
                                </button>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
            
            <Card title="Recent Transactions (Simulated)">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-700">
                        <thead className="bg-gray-800">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Hash</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Amount</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Date</th>
                            </tr>
                        </thead>
                        <tbody className="bg-gray-800 divide-y divide-gray-700">
                            {isLoadingTx ? (
                                <tr><td colSpan={4} className="text-center py-8 text-gray-400">Loading transactions...</td></tr>
                            ) : transactions.length === 0 ? (
                                <tr><td colSpan={4} className="text-center py-8 text-gray-400">No transactions found.</td></tr>
                            ) : (
                                transactions.map((tx) => (
                                <tr key={tx.hash} className="hover:bg-gray-700/50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-300">
                                        <a href={`${selectedNetwork.explorerUrl}/tx/${tx.hash}`} target="_blank" rel="noopener noreferrer" className="hover:text-brand-secondary">{tx.hash.slice(0, 10)}...{tx.hash.slice(-4)}</a>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{parseFloat(ethers.formatEther(tx.value)).toFixed(5)} {selectedNetwork.currency}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <span className={getStatusColor(tx.status)}>{tx.status}</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{new Date(tx.timestamp).toLocaleString()}</td>
                                </tr>
                            )))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

export default Wallet;
