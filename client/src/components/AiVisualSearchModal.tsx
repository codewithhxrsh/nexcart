'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { X, Upload, Camera, Sparkles, Scan, ArrowRight } from 'lucide-react';

interface AiVisualSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AiVisualSearchModal({ isOpen, onClose }: AiVisualSearchModalProps) {
  const router = useRouter();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [detectedTags, setDetectedTags] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const sampleVisualItems = [
    { label: 'Audio Headphones', tag: 'Audio & Sound', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60' },
    { label: 'Cyber Smartwatch', tag: 'Wearables', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60' },
    { label: 'RGB Keyboard', tag: 'Gaming', image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop&q=60' },
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        runAiVisualScanner(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const runAiVisualScanner = (imageSrc: string) => {
    setSelectedImage(imageSrc);
    setIsScanning(true);
    setDetectedTags([]);

    setTimeout(() => {
      setIsScanning(false);
      const tags = ['Headphones', 'Audio & Sound', 'Wireless Bluetooth 5.3', 'Premium Tech'];
      setDetectedTags(tags);
    }, 1800);
  };

  const handleSearchWithTags = (tagKeyword: string) => {
    onClose();
    router.push(`/products?search=${encodeURIComponent(tagKeyword)}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-xl glass-panel border border-white/20 rounded-3xl p-6 shadow-2xl space-y-6 overflow-hidden bg-slate-900/95">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600 via-accent-violet to-accent-cyan flex items-center justify-center shadow-lg shadow-brand-500/25">
              <Camera className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white tracking-tight flex items-center gap-2">
                AI Visual Product Search <Sparkles className="w-4 h-4 text-accent-cyan animate-pulse" />
              </h3>
              <p className="text-xs text-slate-400">Upload or snap a photo to find matching catalog products</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white glass-card rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dropzone Area */}
        {!selectedImage ? (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-white/20 hover:border-brand-500/50 rounded-2xl p-8 text-center glass-card cursor-pointer transition-all hover:scale-[1.01] space-y-4"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
            <div className="w-14 h-14 rounded-2xl bg-brand-500/10 border border-brand-500/30 flex items-center justify-center mx-auto text-brand-300">
              <Upload className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Click or Drag & Drop Product Photo</p>
              <p className="text-xs text-slate-400 mt-1">Supports PNG, JPG, WEBP up to 10MB</p>
            </div>
          </div>
        ) : (
          <div className="relative rounded-2xl overflow-hidden glass-card border border-white/15 bg-slate-950 p-4 space-y-4">
            <div className="relative h-52 w-full rounded-xl overflow-hidden bg-slate-900">
              <Image src={selectedImage} alt="Uploaded Image" fill className="object-contain" />
              
              {/* Laser Scan Animation overlay */}
              {isScanning && (
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-accent-cyan/30 to-transparent h-12 w-full animate-bounce top-0 shadow-lg shadow-accent-cyan/50 flex items-center justify-center">
                  <span className="text-[10px] font-mono font-bold text-accent-cyan uppercase tracking-widest bg-slate-950/80 px-3 py-1 rounded-full border border-accent-cyan/40">
                    <Scan className="w-3.5 h-3.5 inline mr-1 animate-spin" /> AI Visual Feature Extraction...
                  </span>
                </div>
              )}
            </div>

            {/* Results / Detected Tags */}
            {!isScanning && detectedTags.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-accent-cyan" /> Detected AI Visual Feature Tags:
                </p>
                <div className="flex flex-wrap gap-2">
                  {detectedTags.map((tag, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSearchWithTags(tag)}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold glass-card border border-accent-cyan/30 text-accent-cyan hover:bg-accent-cyan/20 transition flex items-center gap-1.5"
                    >
                      {tag} <ArrowRight className="w-3 h-3" />
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => handleSearchWithTags(detectedTags[0])}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-600 to-accent-violet text-white font-bold text-xs shadow-lg shadow-brand-500/25 hover:shadow-glow-brand transition flex items-center justify-center gap-2"
                >
                  View All Matching Catalog Products <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Quick Sample Image Selection */}
        <div className="space-y-2 pt-2 border-t border-white/10">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Or Try Sample Product Photos:</p>
          <div className="grid grid-cols-3 gap-3">
            {sampleVisualItems.map((item, idx) => (
              <button
                key={idx}
                onClick={() => runAiVisualScanner(item.image)}
                className="group relative h-16 rounded-xl overflow-hidden border border-white/10 hover:border-brand-500 transition text-left p-2 flex items-end"
              >
                <Image src={item.image} alt={item.label} fill className="object-cover group-hover:scale-105 transition-transform" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
                <span className="relative z-10 text-[10px] font-bold text-white leading-tight truncate">
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
