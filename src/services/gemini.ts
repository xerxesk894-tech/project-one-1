import { GoogleGenAI, Type, GenerateContentResponse, Modality } from "@google/genai";

const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("Gemini API Key is missing");
  return new GoogleGenAI({ apiKey });
};

export type ImageCategory = 'romantic' | 'comedy' | 'photography' | 'memes' | 'general';

export interface GenerationOptions {
  prompt: string;
  category?: ImageCategory;
  aspectRatio?: "1:1" | "3:4" | "4:3" | "9:16" | "16:9";
}

export const generateImage = async (options: GenerationOptions) => {
  const ai = getAI();
  const model = "gemini-2.5-flash-image";
  
  let finalPrompt = options.prompt;
  if (options.category === 'romantic') finalPrompt = `Romantic style: ${options.prompt}`;
  if (options.category === 'comedy') finalPrompt = `Funny, comedic style, caricature: ${options.prompt}`;
  if (options.category === 'photography') finalPrompt = `Professional photography, high detail, realistic: ${options.prompt}`;
  if (options.category === 'memes') finalPrompt = `Meme style, internet humor: ${options.prompt}`;

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [{ text: finalPrompt }],
    },
    config: {
      imageConfig: {
        aspectRatio: options.aspectRatio || "1:1",
      },
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated");
};

export const editImage = async (base64Images: string | string[], prompt: string, mimeType = "image/png") => {
  const ai = getAI();
  const images = Array.isArray(base64Images) ? base64Images : [base64Images];
  
  const parts = images.map(img => ({
    inlineData: {
      data: img.split(',')[1],
      mimeType,
    },
  }));

  parts.push({ text: prompt } as any);

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: {
      parts: parts as any,
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Failed to edit/merge images");
};

export const enhanceImage = async (base64Image: string, mimeType = "image/png") => {
  return editImage(
    base64Image, 
    "Enhance this image quality, fix any damage, clarify details, increase resolution, and make it look professional and sharp.",
    mimeType
  );
};

