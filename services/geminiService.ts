
import { GoogleGenAI } from "@google/genai";
import { EditRequest, ToolType } from "../types";

// Helper to strip the prefix from base64 string
const stripBase64Prefix = (base64: string): string => {
  return base64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');
};

const getMimeType = (base64: string): string => {
  const match = base64.match(/^data:image\/(png|jpeg|jpg|webp);base64,/);
  return match ? `image/${match[1]}` : 'image/jpeg';
};

const callGemini = async (request: EditRequest, ai: GoogleGenAI, model: string): Promise<string> => {
  const parts: any[] = [];

  // 1. Add Source Image (If exists and required)
  if (request.sourceImage && request.tool !== ToolType.TEXT_TO_IMAGE) {
    parts.push({
      inlineData: {
        data: stripBase64Prefix(request.sourceImage),
        mimeType: getMimeType(request.sourceImage)
      }
    });
  }

  // 2. Add Reference Image (If exists)
  if (request.referenceImage) {
    parts.push({
      inlineData: {
        data: stripBase64Prefix(request.referenceImage),
        mimeType: getMimeType(request.referenceImage)
      }
    });
  }

  // 3. Construct Prompt based on Tool
  let finalPrompt = "";
  
  switch (request.tool) {
    case ToolType.POSE:
      if (request.referenceImage) {
        finalPrompt = `Edit the first image. Change the pose of the person in the first image to match the pose shown in the second image. Maintain the person's identity, face, and clothing from the first image exactly as is. ${request.textPrompt ? `Additional instructions: ${request.textPrompt}` : ''}`;
      } else {
        finalPrompt = `Edit the provided image. Change the person's pose to: ${request.textPrompt || 'standing confidently'}. Maintain the person's identity, face, and clothing.`;
      }
      break;
    
    case ToolType.BODY_SHAPE:
      if (request.referenceImage) {
        finalPrompt = `Edit the first image. Change the body shape and physique of the person in the first image to match the body shape shown in the second image. Maintain the person's face, identity, and skin tone exactly as is. Adjust the clothing fit naturally to the new body shape. ${request.textPrompt ? `Additional instructions: ${request.textPrompt}` : ''}`;
      } else {
        finalPrompt = `Edit the provided image. Change the person's body shape to: ${request.textPrompt || 'muscular and fit'}. Maintain the face and identity. Adjust clothing to fit the new body shape.`;
      }
      break;

    case ToolType.DRESS:
      if (request.referenceImage) {
        finalPrompt = `Edit the first image. Change the clothing of the person in the first image to match the style, texture, and design of the outfit shown in the second image. Keep the person's pose and identity intact. ${request.textPrompt ? `Additional instructions: ${request.textPrompt}` : ''}`;
      } else {
        finalPrompt = `Edit the provided image. Change the person's outfit to: ${request.textPrompt || 'casual modern clothing'}. Keep the pose and identity.`;
      }
      break;

    case ToolType.HAIRSTYLE:
      if (request.referenceImage) {
        finalPrompt = `Edit the first image. Change the hairstyle of the person in the first image to match the hair style, color, and cut shown in the second image. Maintain the person's identity and face exactly as is. ${request.textPrompt ? `Additional instructions: ${request.textPrompt}` : ''}`;
      } else {
        finalPrompt = `Edit the provided image. Change the person's hairstyle to: ${request.textPrompt || 'new stylish hair'}. Maintain the face and identity.`;
      }
      break;
    
    case ToolType.BACKGROUND:
        if (request.textPrompt?.toLowerCase().includes('remove')) {
            finalPrompt = `Edit the image. Remove the background completely and replace it with a solid white background. Keep the foreground subject perfectly masked.`;
        } else {
            finalPrompt = `Edit the image. Replace the background with: ${request.textPrompt}. Ensure lighting on the subject matches the new background.`;
        }
      break;
    
    case ToolType.ENHANCE:
      finalPrompt = "Edit the image. High definition upscale. Improve lighting, sharpness, and details. Reduce noise and make it look like a professional studio photo. 4k resolution.";
      break;

    case ToolType.TEXT_TO_IMAGE:
      finalPrompt = `Generate an image. ${request.textPrompt || 'A high quality professional photo.'}`;
      break;
    
    case ToolType.CUSTOM_EDIT:
      finalPrompt = `Edit the provided image. ${request.textPrompt}`;
      break;
      
    default:
      finalPrompt = "Edit this image to improve it.";
  }

  parts.push({ text: finalPrompt });

  const response = await ai.models.generateContent({
    model: model,
    contents: {
      parts: parts
    },
  });

  // Extract the image from the response
  if (response.candidates && response.candidates[0].content.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData && part.inlineData.data) {
         return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  }
  
  throw new Error("No image generated in this attempt.");
};

export const generateEditedImage = async (request: EditRequest): Promise<string[]> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }

  // Create new instance per request to ensure latest key is used if it changes
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = "gemini-2.5-flash-image"; 

  const count = request.numberOfImages || 1;
  const promises = [];

  for (let i = 0; i < count; i++) {
    promises.push(callGemini(request, ai, model));
  }

  try {
    const results = await Promise.all(promises);
    return results;
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    
    // Check for API Key specific errors
    if (error.message && (error.message.includes("Requested entity was not found") || error.message.includes("API key not valid"))) {
      throw new Error("API_KEY_INVALID");
    }
    
    throw error;
  }
};