
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { Icons } from './constants';
import { ToolType } from './types';
import { generateEditedImage } from './services/geminiService';
import { Button } from './components/Button';
import { ImageUploader } from './components/ImageUploader';

const App = () => {
  // API Key State
  const [hasKey, setHasKey] = useState(false);
  const [keyLoading, setKeyLoading] = useState(true);

  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [refImage, setRefImage] = useState<string | null>(null);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Tool State
  const [activeTool, setActiveTool] = useState<ToolType>(ToolType.POSE);
  const [prompt, setPrompt] = useState('');
  const [numberOfImages, setNumberOfImages] = useState<number>(1);
  
  // Check for API Key on mount
  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio && await window.aistudio.hasSelectedApiKey()) {
        setHasKey(true);
      }
      setKeyLoading(false);
    };
    checkKey();
  }, []);

  const handleApiKeySelect = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      // Even if openSelectKey returns void/undefined in some implementations,
      // we assume success as per instructions and let the next API call validate it.
      setHasKey(true);
    }
  };

  const handleGenerate = async () => {
    // Validation
    if (activeTool === ToolType.TEXT_TO_IMAGE && !prompt.trim()) return;
    if (activeTool === ToolType.CUSTOM_EDIT && (!sourceImage || !prompt.trim())) return;
    if (activeTool !== ToolType.TEXT_TO_IMAGE && !sourceImage) return;

    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);
    setSelectedImageIndex(0);

    try {
      const results = await generateEditedImage({
        sourceImage: sourceImage || undefined,
        tool: activeTool,
        textPrompt: prompt,
        referenceImage: refImage || undefined,
        numberOfImages: numberOfImages,
      });
      setGeneratedImages(results);
    } catch (err: any) {
      if (err.message === "API_KEY_INVALID") {
        setHasKey(false);
        setError("API Key session expired or invalid. Please select a key again.");
      } else {
        setError(err.message || "Something went wrong during generation.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const tools = [
    { id: ToolType.POSE, name: 'Change Pose', icon: <Icons.Pose /> },
    { id: ToolType.BODY_SHAPE, name: 'Body Shape', icon: <Icons.BodyShape /> },
    { id: ToolType.DRESS, name: 'Change Dress', icon: <Icons.Dress /> },
    { id: ToolType.HAIRSTYLE, name: 'Hairstyle', icon: <Icons.Hair /> },
    { id: ToolType.BACKGROUND, name: 'Background', icon: <Icons.Background /> },
    { id: ToolType.ENHANCE, name: 'Enhance', icon: <Icons.Enhance /> },
    { id: ToolType.CUSTOM_EDIT, name: 'Custom Edit', icon: <Icons.Edit /> },
    { id: ToolType.TEXT_TO_IMAGE, name: 'Generate Image', icon: <Icons.ImageGen /> },
  ];

  const isTextToImage = activeTool === ToolType.TEXT_TO_IMAGE;
  const isCustomEdit = activeTool === ToolType.CUSTOM_EDIT;
  
  // Validation logic for button
  const canGenerate = (
      (isTextToImage && !!prompt.trim()) ||
      (isCustomEdit && !!sourceImage && !!prompt.trim()) ||
      (!isTextToImage && !isCustomEdit && !!sourceImage)
  ) && !isLoading;
  
  const showPromptInput = [
    ToolType.POSE,
    ToolType.BODY_SHAPE,
    ToolType.DRESS, 
    ToolType.HAIRSTYLE, 
    ToolType.BACKGROUND, 
    ToolType.TEXT_TO_IMAGE, 
    ToolType.CUSTOM_EDIT
  ].includes(activeTool);

  const showRefImageInput = [ToolType.POSE, ToolType.BODY_SHAPE, ToolType.DRESS, ToolType.HAIRSTYLE].includes(activeTool);

  // Render Landing Page if no API Key
  if (!hasKey) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md w-full bg-slate-800 p-8 rounded-2xl shadow-2xl border border-slate-700">
          <div className="w-16 h-16 bg-yellow-400/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-yellow-400"><Icons.Sparkles /></span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Welcome to CustomBody AI</h1>
          <p className="text-slate-400 mb-8">
            Unleash your creativity with our advanced AI photo editor. 
            To get started, please connect your Google Gemini API key.
          </p>
          
          <Button 
            onClick={handleApiKeySelect} 
            className="w-full py-3 text-lg justify-center mb-4"
          >
            Get Started
          </Button>
          
          <p className="text-xs text-slate-500">
            By connecting, you agree to use a key from a paid GCP project. 
            <br />
            <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-yellow-400 hover:underline">
              View Billing Documentation
            </a>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col md:flex-row">
      
      {/* Sidebar Controls */}
      <aside className="w-full md:w-80 border-r border-slate-800 bg-slate-900/50 flex-shrink-0 flex flex-col h-screen overflow-y-auto z-10">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent flex items-center gap-2">
            CustomBody <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700">AI</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1">Nano Banana Editor</p>
        </div>

        <div className="p-6 space-y-8 flex-1">
          {/* Tool Selector */}
          <div className="space-y-3">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Select Feature</label>
            <div className="grid grid-cols-2 gap-2">
              {tools.map((tool) => (
                <button
                  key={tool.id}
                  onClick={() => {
                    setActiveTool(tool.id);
                    setRefImage(null); // Reset Ref Image on switch
                    // Reset irrelevant state when switching
                    if (tool.id === ToolType.TEXT_TO_IMAGE) {
                        setSourceImage(null);
                    }
                  }}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${
                    activeTool === tool.id
                      ? 'bg-yellow-400/10 border-yellow-400 text-yellow-400'
                      : 'bg-slate-800 border-transparent text-slate-400 hover:bg-slate-750 hover:text-slate-200'
                  }`}
                >
                  {tool.icon}
                  <span className="text-xs font-medium mt-2">{tool.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Tool Controls */}
          <div className="space-y-4 animate-fadeIn">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {activeTool === ToolType.POSE && 'Pose Settings'}
                {activeTool === ToolType.BODY_SHAPE && 'Body Shape'}
                {activeTool === ToolType.DRESS && 'Outfit Settings'}
                {activeTool === ToolType.HAIRSTYLE && 'Hair Settings'}
                {activeTool === ToolType.BACKGROUND && 'Scene Settings'}
                {activeTool === ToolType.ENHANCE && 'Enhancement'}
                {activeTool === ToolType.CUSTOM_EDIT && 'Custom Instructions'}
                {activeTool === ToolType.TEXT_TO_IMAGE && 'Prompt Settings'}
              </label>
            </div>

            {/* Variations Control */}
            <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700">
                <div className="flex justify-between mb-2">
                    <span className="text-xs text-slate-300">Variations</span>
                    <span className="text-xs text-yellow-400 font-bold">{numberOfImages}</span>
                </div>
                <input 
                    type="range" 
                    min="1" 
                    max="4" 
                    step="1"
                    value={numberOfImages} 
                    onChange={(e) => setNumberOfImages(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-yellow-400"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                    <span>1</span><span>2</span><span>3</span><span>4</span>
                </div>
            </div>

            {showPromptInput && (
              <div className="space-y-4">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={
                      activeTool === ToolType.POSE ? "E.g., Sitting on a chair, running fast, waving hello..." :
                      activeTool === ToolType.BODY_SHAPE ? "E.g., Muscular physique, slimmer waist, taller..." :
                      activeTool === ToolType.DRESS ? "E.g., A red evening gown..." : 
                      activeTool === ToolType.HAIRSTYLE ? "E.g., Blonde bob cut, curly long hair..." : 
                      activeTool === ToolType.BACKGROUND ? "E.g., A futuristic city street..." :
                      activeTool === ToolType.CUSTOM_EDIT ? "Describe how to edit the image (e.g. 'Add sunglasses', 'Turn into a cartoon')..." :
                      "Describe the image you want to generate..."
                  }
                  className="w-full h-24 bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm focus:ring-2 focus:ring-yellow-400 focus:outline-none resize-none"
                />
                
                {showRefImageInput && (
                  <div className="space-y-2">
                    <p className="text-xs text-slate-400">Or use a reference image (Optional)</p>
                    {refImage ? (
                      <div className="relative group">
                        <img src={refImage} alt="Ref" className="w-full h-32 object-cover rounded-lg border border-slate-700" />
                        <button 
                          onClick={() => setRefImage(null)}
                          className="absolute top-2 right-2 bg-red-500/80 p-1 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                            <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                          </svg>
                        </button>
                      </div>
                    ) : (
                      <ImageUploader onImageSelected={setRefImage} compact label="Upload Reference" />
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTool === ToolType.ENHANCE && (
              <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                <p className="text-sm text-slate-300">
                  AI will automatically improve resolution, lighting, and detail sharpness.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="p-6 border-t border-slate-800 bg-slate-900">
          <Button 
            onClick={handleGenerate} 
            isLoading={isLoading} 
            disabled={!canGenerate}
            className="w-full py-4 text-lg"
            icon={<Icons.Sparkles />}
          >
            {isTextToImage ? "Generate Image" : "Apply Edits"}
          </Button>
          {!canGenerate && !isLoading && (
            <p className="text-center text-xs text-red-400 mt-2">
                {isTextToImage 
                  ? "Please enter a prompt" 
                  : isCustomEdit 
                    ? "Upload an image AND enter a prompt"
                    : "Upload a source image first"
                }
            </p>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-10 flex flex-col h-screen overflow-hidden">
        
        {/* Workspace */}
        <div className="flex-1 flex flex-col md:flex-row gap-6 min-h-0">
          
          {/* Source Panel (Hidden for Text-To-Image) */}
          {!isTextToImage && (
              <div className="flex-1 flex flex-col min-h-0 bg-slate-800/30 rounded-2xl border border-slate-800 overflow-hidden">
                 <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
                    <h3 className="font-medium text-slate-300">Original</h3>
                    {sourceImage && (
                      <button onClick={() => setSourceImage(null)} className="text-xs text-red-400 hover:text-red-300">Clear</button>
                    )}
                 </div>
                 <div className="flex-1 p-4 flex items-center justify-center overflow-auto relative">
                    {sourceImage ? (
                      <img src={sourceImage} alt="Source" className="max-w-full max-h-full object-contain shadow-2xl rounded-lg" />
                    ) : (
                      <div className="w-full max-w-md">
                        <ImageUploader onImageSelected={setSourceImage} label="Drop your photo here" />
                      </div>
                    )}
                 </div>
              </div>
          )}

          {/* Result Panel */}
          <div className="flex-1 flex flex-col min-h-0 bg-slate-800/30 rounded-2xl border border-slate-800 overflow-hidden relative">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
                <h3 className="font-medium text-slate-300">Result {generatedImages.length > 1 ? `(${selectedImageIndex + 1}/${generatedImages.length})` : ''}</h3>
                {generatedImages.length > 0 && (
                   <a 
                     href={generatedImages[selectedImageIndex]} 
                     download={`custombody-${Date.now()}.png`}
                     className="flex items-center gap-1 text-xs text-yellow-400 hover:text-yellow-300"
                   >
                     <Icons.Download /> Save
                   </a>
                )}
             </div>
             <div className="flex-1 p-4 flex flex-col items-center justify-center overflow-hidden bg-slate-900 relative">
                
                {/* Main Image Display */}
                <div className="flex-1 flex items-center justify-center w-full min-h-0 relative mb-4">
                    {isLoading ? (
                      <div className="flex flex-col items-center gap-4 animate-pulse">
                         <div className="w-16 h-16 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
                         <p className="text-slate-400 text-sm font-medium tracking-wide">
                             {numberOfImages > 1 ? `Generating ${numberOfImages} variations...` : "Processing..."}
                         </p>
                      </div>
                    ) : generatedImages.length > 0 ? (
                      <img src={generatedImages[selectedImageIndex]} alt="Generated" className="max-w-full max-h-full object-contain shadow-2xl rounded-lg" />
                    ) : (
                      <div className="text-slate-600 flex flex-col items-center">
                        <div className="w-16 h-16 rounded-full bg-slate-800 mb-4 flex items-center justify-center">
                          <Icons.Sparkles />
                        </div>
                        <p>AI result will appear here</p>
                      </div>
                    )}
                </div>

                {/* Variations Carousel */}
                {!isLoading && generatedImages.length > 1 && (
                    <div className="h-20 w-full flex gap-2 overflow-x-auto pb-2 px-2 snap-x">
                        {generatedImages.map((img, idx) => (
                            <button 
                                key={idx}
                                onClick={() => setSelectedImageIndex(idx)}
                                className={`flex-shrink-0 h-16 w-16 rounded-lg overflow-hidden border-2 transition-all snap-start ${
                                    selectedImageIndex === idx ? 'border-yellow-400 ring-2 ring-yellow-400/30' : 'border-slate-700 opacity-60 hover:opacity-100'
                                }`}
                            >
                                <img src={img} className="w-full h-full object-cover" />
                            </button>
                        ))}
                    </div>
                )}
                
                {error && (
                  <div className="absolute inset-0 bg-slate-900/90 flex items-center justify-center p-6 text-center z-50">
                    <div className="bg-red-500/10 border border-red-500/50 p-6 rounded-xl max-w-sm">
                      <p className="text-red-400 font-medium mb-2">Generation Failed</p>
                      <p className="text-sm text-slate-300">{error}</p>
                      <Button variant="secondary" className="mt-4 w-full" onClick={() => {
                        setError(null);
                        // If invalid key, force re-selection prompt
                        if (error.includes("API Key session expired")) {
                            setHasKey(false);
                        }
                      }}>Dismiss</Button>
                    </div>
                  </div>
                )}
             </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;