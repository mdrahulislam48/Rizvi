
export enum ToolType {
  POSE = 'POSE',
  BODY_SHAPE = 'BODY_SHAPE',
  DRESS = 'DRESS',
  BACKGROUND = 'BACKGROUND',
  HAIRSTYLE = 'HAIRSTYLE',
  ENHANCE = 'ENHANCE',
  TEXT_TO_IMAGE = 'TEXT_TO_IMAGE',
  CUSTOM_EDIT = 'CUSTOM_EDIT'
}

export interface GeneratedImage {
  imageUrl: string;
  timestamp: number;
}

export interface EditRequest {
  sourceImage?: string; // Base64, optional for text-to-image
  tool: ToolType;
  textPrompt?: string;
  referenceImage?: string; // Base64 for dress/hair/pose reference
  numberOfImages?: number;
}