import { GoogleGenAI, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const imageGenKeywords = /^(generate|create|draw|show me|make) an? (image|picture|photo|drawing) of/i;

export async function generateContent(prompt: string): Promise<{ type: 'text' | 'image'; data: string }> {
  try {
    if (imageGenKeywords.test(prompt.trim())) {
      // Handle Image Generation
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: prompt }],
        },
        config: {
          responseModalities: [Modality.IMAGE],
        },
      });

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64ImageBytes: string = part.inlineData.data;
          const imageUrl = `data:image/png;base64,${base64ImageBytes}`;
          return { type: 'image', data: imageUrl };
        }
      }
      throw new Error("Image data was not found in the response.");

    } else {
      // Handle Text Generation
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are Aura, a futuristic AI assistant. Be concise, helpful, and maintain a slightly sophisticated, futuristic persona.",
        },
      });
      return { type: 'text', data: response.text };
    }
  } catch (error) {
    console.error("Error generating content from Gemini:", error);
    if (error instanceof Error && error.message.includes("billing")) {
         throw new Error("Image generation is not available. Please ensure you have enabled billing for your API key.");
    }
    throw new Error("Failed to get a response from the AI. Please check your connection or API key.");
  }
}