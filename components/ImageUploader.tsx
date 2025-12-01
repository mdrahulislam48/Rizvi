import React, { useRef } from 'react';
import { Icons } from '../constants';

interface ImageUploaderProps {
  onImageSelected: (base64: string) => void;
  label?: string;
  className?: string;
  compact?: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ 
  onImageSelected, 
  label = "Upload Image",
  className = "",
  compact = false
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageSelected(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerUpload = () => {
    inputRef.current?.click();
  };

  return (
    <div 
      onClick={triggerUpload}
      className={`
        relative border-2 border-dashed border-slate-600 rounded-xl 
        flex flex-col items-center justify-center 
        cursor-pointer hover:border-yellow-400 hover:bg-slate-800/50 
        transition-all group
        ${compact ? 'p-4 h-32' : 'p-8 h-64'}
        ${className}
      `}
    >
      <input 
        type="file" 
        accept="image/*" 
        ref={inputRef} 
        onChange={handleFileChange} 
        className="hidden" 
      />
      
      <div className={`p-3 rounded-full bg-slate-800 group-hover:bg-slate-700 transition-colors mb-3`}>
        <Icons.Upload />
      </div>
      
      <p className="text-slate-300 font-medium text-center">{label}</p>
      {!compact && <p className="text-slate-500 text-sm mt-2">Click to browse</p>}
    </div>
  );
};