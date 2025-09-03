import React, { useState } from 'react';
import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-solidity';
import { marked } from 'marked';
import Card from '../components/Card';
import Button from '../components/Button';
import { explainSolidityCode } from '../services/geminiService';
import { SpinnerIcon } from '../components/icons/UiIcons';
import { useAppContext } from '../context/AppContext';

const initialCode = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract SimpleNFT {
    string public name;
    string public symbol;
    uint256 private _nextTokenId;

    mapping(uint256 => address) private _owners;
    mapping(address => uint256) private _balances;

    constructor(string memory _name, string memory _symbol) {
        name = _name;
        symbol = _symbol;
    }

    function safeMint(address to) public {
        uint256 tokenId = _nextTokenId++;
        _balances[to]++;
        _owners[tokenId] = to;
    }

    function ownerOf(uint256 tokenId) public view returns (address) {
        return _owners[tokenId];
    }
}`;

const Developer: React.FC = () => {
  const [code, setCode] = useState(initialCode);
  const [isDeploying, setIsDeploying] = useState(false);
  const [isExplaining, setIsExplaining] = useState(false);
  const [deploymentResult, setDeploymentResult] = useState<string | null>(null);
  const [explanation, setExplanation] = useState<string | null>(null);
  const { isConnected } = useAppContext();

  const handleDeploy = () => {
    setIsDeploying(true);
    setDeploymentResult(null);
    setTimeout(() => {
      const contractAddress = `0x${[...Array(40)].map(() => Math.floor(Math.random() * 16).toString(16)).join('')}`;
      setDeploymentResult(`Contract deployed successfully! Address: ${contractAddress}`);
      setIsDeploying(false);
    }, 2500);
  };
  
  const handleExplain = async () => {
      setIsExplaining(true);
      setExplanation(null);
      try {
          const result = await explainSolidityCode(code);
          const htmlResult = await marked.parse(result);
          setExplanation(htmlResult);
      } catch (error) {
          setExplanation("Failed to get explanation.");
          console.error(error);
      } finally {
          setIsExplaining(false);
      }
  };


  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Developer Suite</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Solidity IDE">
          <div className="bg-gray-900 rounded-md border border-gray-700 h-96 overflow-auto font-mono text-sm">
            <Editor
              value={code}
              onValueChange={c => setCode(c)}
              highlight={c => Prism.highlight(c, Prism.languages.solidity, 'solidity')}
              padding={10}
              style={{
                fontFamily: '"Fira Code", "Fira Mono", monospace',
                fontSize: 14,
                outline: 'none',
              }}
            />
          </div>
          <div className="flex space-x-2 mt-4">
              <Button onClick={handleDeploy} isLoading={isDeploying} disabled={!isConnected}>
                Simulate Deploy
              </Button>
              <Button onClick={handleExplain} isLoading={isExplaining} variant="secondary">
                  Explain with AI
              </Button>
          </div>
          {!isConnected && <p className="text-xs text-yellow-400 mt-2">Connect your wallet to simulate contract deployment.</p>}
          {deploymentResult && (
            <div className="mt-4 p-3 bg-green-900/50 border border-green-500 text-green-300 rounded-md text-sm font-mono break-all">
              {deploymentResult}
            </div>
          )}
        </Card>
        
        <Card title="AI Code Explanation">
            {isExplaining && (
                <div className="flex flex-col items-center justify-center h-full">
                    <SpinnerIcon className="w-12 h-12 text-brand-secondary"/>
                    <p className="mt-2 text-gray-300">AI is analyzing the code...</p>
                </div>
            )}
            {!isExplaining && !explanation && (
                <div className="flex items-center justify-center h-full text-gray-500 text-center p-4">
                    <p>Click "Explain with AI" to get a detailed breakdown of your smart contract.</p>
                </div>
            )}
            {explanation && (
                 <div className="prose prose-invert prose-sm max-w-none h-[450px] overflow-y-auto" dangerouslySetInnerHTML={{ __html: explanation }} />
            )}
        </Card>
      </div>
    </div>
  );
};

export default Developer;