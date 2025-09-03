import { GoogleGenAI } from "@google/genai";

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
    throw new Error("API_KEY environment variable not set.");
  }
  
  aiInstance = new GoogleGenAI({ apiKey });
  return aiInstance;
};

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
    // If the error is due to missing API key, provide a nice fallback.
    if (error instanceof Error && error.message.includes("API_KEY")) {
        console.warn("API_KEY not set. Returning placeholder image.");
        return `https://picsum.photos/seed/${encodeURIComponent(prompt)}/512/512`;
    }
    // Provide a generic error placeholder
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
        console.error("Error explaining code:", error);
        if (error instanceof Error && error.message.includes("API_KEY")) {
            return "API Key not configured. Please set the API_KEY environment variable to use the AI code explanation feature.";
        }
        return "An error occurred while communicating with the AI. Please try again.";
    }
};
