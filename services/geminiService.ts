import { GoogleGenAI, Type } from "@google/genai";

let aiInstance: GoogleGenAI | null = null;

/**
 * Lazily initializes and returns a singleton instance of the GoogleGenAI client.
 * This prevents the app from crashing on load if the API key is not yet configured.
 * @throws {Error} if the API_KEY environment variable is not set.
 */
const getAiClient = (): GoogleGenAI => {
  if (aiInstance) {
    return aiInstance;
  }

  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY environment variable not set. Please configure it to use AI features.");
  }
  
  aiInstance = new GoogleGenAI({ apiKey });
  return aiInstance;
};

const handleApiError = (error: unknown, featureName: string): string => {
    console.error(`Error with ${featureName}:`, error);
    if (error instanceof Error && error.message.includes("API_KEY")) {
        return `API Key not configured. Please set the API_KEY environment variable to use the ${featureName} feature.`;
    }
    return `An error occurred while communicating with the AI for ${featureName}. Please try again.`;
}

export const generateImage = async (prompt: string): Promise<string> => {
  try {
    const ai = getAiClient();
    const response = await ai.models.generateImages({
        model: 'imagen-3.0-generate-002',
        prompt: prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '1:1',
        },
    });
    
    if (response.generatedImages && response.generatedImages.length > 0) {
        const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
        return `data:image/jpeg;base64,${base64ImageBytes}`;
    } else {
        throw new Error("No image was generated.");
    }
  } catch (error) {
    console.error("Error generating image:", error);
    if (error instanceof Error && error.message.includes("API_KEY")) {
        console.warn("API_KEY not set. Returning placeholder image.");
        return `https://picsum.photos/seed/${encodeURIComponent(prompt)}/512/512`;
    }
    return `https://picsum.photos/seed/error/512/512`;
  }
};

export const explainSolidityCode = async (code: string): Promise<string> => {
    try {
        const ai = getAiClient();
        const fullPrompt = `
You are an expert Solidity developer and code reviewer.
Explain the following Solidity smart contract. Break down its purpose, state variables, functions, and any potential security considerations.
Format your explanation clearly using markdown.

\`\`\`solidity
${code}
\`\`\`
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: fullPrompt,
        });

        return response.text;
    } catch (error) {
        return handleApiError(error, "AI Code Explanation");
    }
};

export const suggestNftDetails = async (prompt: string): Promise<{name: string, description: string}> => {
    try {
        const ai = getAiClient();
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Based on the following art prompt, suggest a creative name and a short, compelling description for an NFT.\n\nPrompt: "${prompt}"`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        name: {
                            type: Type.STRING,
                            description: "A creative and short name for the NFT artwork."
                        },
                        description: {
                            type: Type.STRING,
                            description: "A compelling, one or two sentence description for the NFT."
                        }
                    }
                }
            }
        });
        
        return JSON.parse(response.text);
    } catch (error) {
        console.error("Error suggesting NFT details:", error);
        // In case of error, return a fallback that won't crash the app
        return {
            name: "AI Suggestion Failed",
            description: "Could not generate details. Please try again or enter manually."
        };
    }
};

export const summarizeBlockchainData = async (data: object): Promise<string> => {
    try {
        const ai = getAiClient();
        const fullPrompt = `
You are a helpful blockchain analyst. Explain the following blockchain data in a simple, easy-to-understand way for a non-technical user.
Focus on the key information: what happened, who was involved (from/to), and what was the value.

Data:
\`\`\`json
${JSON.stringify(data, null, 2)}
\`\`\`
        `;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: fullPrompt,
        });
        return response.text;
    } catch (error) {
        return handleApiError(error, "AI Blockchain Summary");
    }
};