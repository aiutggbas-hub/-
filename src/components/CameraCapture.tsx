import React, { useState, useRef } from 'react';
import { Camera, Upload, X, Loader2, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CameraCaptureProps {
  onCapture: (base64: string) => void;
  isLoading: boolean;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, isLoading }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setPreview(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleConfirm = () => {
    if (preview) {
      onCapture(preview);
    }
  };

  const handleReset = () => {
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="w-full max-w-md mx-auto p-4">
      <AnimatePresence mode="wait">
        {!preview ? (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col gap-4"
          >
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="aspect-square rounded-3xl border-4 border-dashed border-slate-200 flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all group relative overflow-hidden"
            >
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Camera className="w-10 h-10 text-primary" />
              </div>
              <div className="text-center px-6">
                <p className="font-bold text-lg">صور السؤال أو ارفعه</p>
                <p className="text-slate-500 text-sm">رياضيات، فيزياء، كيمياء، إنجليزي</p>
              </div>
              
              {/* Capture Tips */}
              <div className="absolute bottom-4 left-4 right-4 flex justify-center gap-2">
                <div className="bg-slate-100/80 backdrop-blur-sm px-3 py-1 rounded-full text-[10px] font-bold text-slate-500 border border-slate-200">إضاءة جيدة 💡</div>
                <div className="bg-slate-100/80 backdrop-blur-sm px-3 py-1 rounded-full text-[10px] font-bold text-slate-500 border border-slate-200">زاوية مستقيمة 📐</div>
              </div>

              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/*" 
                className="hidden" 
              />
            </div>
            
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-4 bg-white border border-slate-200 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors"
            >
              <Upload className="w-5 h-5" />
              اختيار من الاستوديو
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="relative"
          >
            <div className="relative overflow-hidden rounded-3xl shadow-xl border-4 border-white">
              <img 
                src={preview} 
                alt="Preview" 
                className="w-full aspect-square object-cover" 
              />
              {isLoading && (
                <motion.div 
                  initial={{ top: "-10%" }}
                  animate={{ top: "110%" }}
                  transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                  className="absolute left-0 right-0 h-1 bg-primary shadow-[0_0_15px_rgba(15,23,42,0.8)] z-10"
                />
              )}
              {isLoading && (
                <div className="absolute inset-0 bg-primary/10 backdrop-blur-[1px] animate-pulse" />
              )}
            </div>
            
            {!isLoading && (
              <button 
                onClick={handleReset}
                className="absolute top-4 right-4 w-10 h-10 bg-black/50 backdrop-blur-md text-white rounded-full flex items-center justify-center hover:bg-black/70 transition-colors z-20"
              >
                <X className="w-6 h-6" />
              </button>
            )}
            
            <div className="mt-6 flex gap-3">
              <button 
                onClick={handleConfirm}
                disabled={isLoading}
                className="flex-1 py-4 bg-primary text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/30 hover:bg-primary/90 disabled:opacity-50 transition-all"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    جاري التحليل...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    تأكيد وحل السؤال
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
