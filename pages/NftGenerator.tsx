import React, { useState } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import { generateImage, suggestNftDetails } from '../services/geminiService';
import { useAppContext } from '../context/AppContext';
import { SpinnerIcon, SparklesIcon, ImageIcon, CheckIcon } from '../components/icons/UiIcons';

const NftGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [nftName, setNftName] = useState('');
  const [nftDescription, setNftDescription] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [isMinting, setIsMinting] = useState(false);
  const [mintSuccess, setMintSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { addNft, isConnected } = useAppContext();

  const handleGenerate = async () => {
    if (!prompt) return;
    setIsGenerating(true);
    setGeneratedImage(null);
    setMintSuccess(false);
    setError(null);

    try {
      const imageUrl = await generateImage(prompt);
      if (imageUrl.includes('picsum.photos')) {
          setError('AI image generation failed. Displaying a placeholder.');
      }
      setGeneratedImage(imageUrl);
    } catch (e) {
      setError("An unexpected error occurred while generating the image.");
      console.error("Failed to generate image", e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSuggest = async () => {
    if(!prompt) return;
    setIsSuggesting(true);
    const details = await suggestNftDetails(prompt);
    setNftName(details.name);
    setNftDescription(details.description);
    setIsSuggesting(false);
  };

  const handleMint = () => {
    if (!generatedImage || !nftName || !nftDescription) return;
    setIsMinting(true);
    // Simulate minting delay
    setTimeout(() => {
      addNft({
        name: nftName,
        description: nftDescription,
        imageUrl: generatedImage,
      });
      setIsMinting(false);
      setMintSuccess(true);
      
      // Reset form after success
      setTimeout(() => {
        setPrompt('');
        setNftName('');
        setNftDescription('');
        setGeneratedImage(null);
        setMintSuccess(false);
        setError(null);
      }, 3000);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">AI NFT Generator & Minter</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="1. Describe Your Artwork">
          <div className="space-y-4">
            <div>
              <label htmlFor="prompt" className="block text-sm font-medium text-gray-300">Prompt</label>
              <textarea
                id="prompt"
                rows={4}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="mt-1 block w-full bg-gray-900 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-brand-primary focus:border-brand-primary sm:text-sm"
                placeholder="e.g., A cyberpunk cat riding a rocket through a neon city"
              />
            </div>
            <div className="flex flex-wrap gap-2">
                <Button onClick={handleGenerate} isLoading={isGenerating} disabled={!prompt}>
                    Generate Image
                </Button>
                <Button onClick={handleSuggest} isLoading={isSuggesting} disabled={!prompt} variant="secondary">
                    <SparklesIcon className="w-4 h-4 mr-2"/>
                    Suggest Details
                </Button>
            </div>
          </div>
        </Card>
        
        <div className="flex flex-col space-y-6">
            <Card title="2. Preview & Mint">
                <div className="flex flex-col items-center justify-center min-h-[200px]">
                {isGenerating && (
                    <div className="text-center">
                        <SpinnerIcon className="w-12 h-12 text-brand-secondary mx-auto"/>
                        <p className="mt-2 text-gray-300">AI is creating your masterpiece...</p>
                    </div>
                )}
                {error && <p className="text-red-400 text-center">{error}</p>}
                {generatedImage && !isGenerating && (
                    <img src={generatedImage} alt="Generated NFT artwork" className="rounded-lg w-full max-w-sm mx-auto aspect-square object-cover border-2 border-brand-primary" />
                )}
                {!generatedImage && !isGenerating && !error && (
                     <div className="text-center text-gray-500">
                        <ImageIcon className="w-16 h-16 mx-auto" />
                        <p className="mt-2">Your generated image will appear here.</p>
                    </div>
                )}
                </div>
            </Card>
            
            {generatedImage && (
            <Card title="3. Add Details & Mint">
                <div className="w-full space-y-4">
                     <div>
                        <label htmlFor="nftName" className="block text-sm font-medium text-gray-300">Name</label>
                        <input type="text" id="nftName" value={nftName} onChange={e => setNftName(e.target.value)} className="mt-1 block w-full bg-gray-900 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-brand-primary focus:border-brand-primary sm:text-sm" placeholder="My Awesome NFT"/>
                    </div>
                     <div>
                        <label htmlFor="nftDescription" className="block text-sm font-medium text-gray-300">Description</label>
                        <textarea id="nftDescription" rows={3} value={nftDescription} onChange={e => setNftDescription(e.target.value)} className="mt-1 block w-full bg-gray-900 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-brand-primary focus:border-brand-primary sm:text-sm" placeholder="A unique piece of digital art."/>
                    </div>
                    <Button onClick={handleMint} isLoading={isMinting} disabled={!nftName || !nftDescription || isGenerating || !isConnected} className="w-full">
                      {isConnected ? 'Mint NFT (Simulated)' : 'Connect Wallet to Mint'}
                    </Button>
                </div>
            </Card>
            )}
        </div>
      </div>
       {mintSuccess && (
            <div className="fixed bottom-10 right-10 bg-green-500 text-white py-2 px-4 rounded-lg shadow-lg flex items-center">
                <CheckIcon className="w-5 h-5 mr-2"/>
                NFT Minted Successfully!
            </div>
        )}
    </div>
  );
};

export default NftGenerator;
