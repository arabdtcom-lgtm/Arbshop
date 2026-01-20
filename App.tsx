
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect, useRef } from 'react';
import { Layout, Box, Image as ImageIcon, Wand2, Layers, Plus, Trash2, Download, History, Sparkles, Shirt, Move, Maximize, RotateCcw, Zap, Cpu, ArrowRight, Globe, Scan, Camera, Aperture, Repeat, SprayCan, Triangle, Package, Menu, X, Check, MousePointer2, ShoppingCart, Copy, Sparkle, Edit3, Save, ExternalLink, Loader2, ZoomIn, ZoomOut, Search } from 'lucide-react';
import { Button } from './components/Button';
import { FileUploader } from './components/FileUploader';
import { generateMockup, generateAsset, generateProductMetadata } from './services/geminiService';
import { Asset, GeneratedMockup, AppView, LoadingState, PlacedLayer, WooProductData } from './types';
import { useApiKey } from './hooks/useApiKey';
import ApiKeyDialog from './components/ApiKeyDialog';
import { WooCommerceSyncModal } from './components/WooCommerceSyncModal';

// --- Intro Animation Component ---

const IntroSequence = ({ onComplete }: { onComplete: () => void }) => {
  const [phase, setPhase] = useState<'enter' | 'wait' | 'spray' | 'admire' | 'exit' | 'prism' | 'explode'>('enter');

  useEffect(() => {
    const schedule = [
      { t: 100, fn: () => setPhase('enter') },
      { t: 1800, fn: () => setPhase('wait') },
      { t: 2400, fn: () => setPhase('spray') },
      { t: 4000, fn: () => setPhase('admire') },
      { t: 5000, fn: () => setPhase('exit') },
      { t: 5600, fn: () => setPhase('prism') },
      { t: 7800, fn: () => setPhase('explode') },
      { t: 8500, fn: () => onComplete() }
    ];
    const timers = schedule.map(s => setTimeout(s.fn, s.t));
    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  return (
    <div className={`fixed inset-0 z-[100] bg-black flex items-center justify-center overflow-hidden font-sans select-none
      ${phase === 'explode' ? 'animate-[fadeOut_1s_ease-out_forwards] pointer-events-none' : ''}
    `}>
      <div className={`absolute inset-0 bg-white pointer-events-none z-50 transition-opacity duration-300 ease-out ${phase === 'explode' ? 'opacity-100' : 'opacity-0'}`}></div>
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_80%)]"></div>
      <div className="relative w-full max-w-4xl h-96 flex items-center justify-center scale-[0.6] md:scale-100">
        {(phase !== 'prism' && phase !== 'explode') && (
          <div className={`relative z-10 flex flex-col items-center transition-transform will-change-transform
             ${phase === 'enter' ? 'animate-[hopIn_1.6s_cubic-bezier(0.34,1.56,0.64,1)_forwards]' : ''}
             ${phase === 'exit' ? 'animate-[anticipateSprint_0.8s_ease-in_forwards]' : ''}
          `}>
             <div className={`w-32 h-36 bg-zinc-100 rounded-xl relative overflow-hidden shadow-2xl transition-all duration-300 border-4
                ${phase === 'spray' || phase === 'admire' || phase === 'exit' 
                  ? 'border-indigo-500 shadow-[0_0_40px_rgba(99,102,241,0.5)]' 
                  : 'border-zinc-300'}
             `}>
                <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-8 h-full bg-zinc-200/50 border-x border-zinc-300/50 transition-opacity duration-200 ${phase === 'spray' || phase === 'admire' || phase === 'exit' ? 'opacity-0' : 'opacity-100'}`}></div>
                <div className="absolute top-6 left-1/2 -translate-x-1/2 w-20 h-10 bg-zinc-800 rounded-md flex items-center justify-center gap-4 overflow-hidden border border-zinc-700 shadow-inner z-20">
                   <div className={`w-2 h-2 bg-cyan-400 rounded-full transition-all duration-300 ${phase === 'spray' ? 'scale-y-10 bg-yellow-400' : 'animate-pulse'}`}></div>
                   <div className={`w-2 h-2 bg-cyan-400 rounded-full transition-all duration-300 ${phase === 'spray' ? 'scale-y-10 bg-yellow-400' : 'animate-pulse'}`}></div>
                </div>
                <div className={`absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 transition-opacity duration-500 ${phase === 'spray' || phase === 'admire' || phase === 'exit' ? 'opacity-100' : 'opacity-0'}`}></div>
                <div className={`absolute inset-0 bg-white mix-blend-overlay pointer-events-none ${phase === 'spray' ? 'animate-[flash_0.2s_ease-out]' : 'opacity-0'}`}></div>
                <div className={`absolute bottom-6 left-1/2 -translate-x-1/2 transition-all duration-500 transform z-20
                   ${phase === 'spray' || phase === 'admire' || phase === 'exit' ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-50 translate-y-4'}
                `}>
                   <div className="w-10 h-10 bg-white text-indigo-600 rounded flex items-center justify-center shadow-lg">
                      <Package size={24} strokeWidth={3} />
                   </div>
                </div>
             </div>
             <div className="flex gap-10 -mt-1 z-0">
                <div className={`w-3 h-8 bg-zinc-800 rounded-b-full origin-top ${phase === 'enter' ? 'animate-[legMove_0.2s_infinite_alternate]' : ''} ${phase === 'exit' ? 'animate-[legMove_0.1s_infinite_alternate]' : ''}`}></div>
                <div className={`w-3 h-8 bg-zinc-800 rounded-b-full origin-top ${phase === 'enter' ? 'animate-[legMove_0.2s_infinite_alternate-reverse]' : ''} ${phase === 'exit' ? 'animate-[legMove_0.1s_infinite_alternate-reverse]' : ''}`}></div>
             </div>
          </div>
        )}
        {phase === 'spray' && (
          <div className="absolute z-20 animate-[swoopIn_0.4s_cubic-bezier(0.17,0.67,0.83,0.67)_forwards]" style={{ right: '22%', top: '5%' }}>
             <div className="relative animate-[shake_0.15s_infinite]">
                <SprayCan size={80} className="text-zinc-300 fill-zinc-800 rotate-[-15deg] drop-shadow-2xl" />
                <div className="absolute top-0 -left-4 w-6 h-6 bg-white rounded-full blur-md animate-ping"></div>
                <div className="absolute top-4 -left-8 w-40 h-40 pointer-events-none overflow-visible">
                   {[...Array(20)].map((_, i) => (
                      <div key={i} className="absolute w-2 h-2 bg-gradient-to-r from-indigo-400 to-purple-400 rounded-full animate-[sprayParticle_0.4s_linear_forwards]" style={{ top: Math.random() * 20, left: 0, animationDelay: `${Math.random() * 0.3}s` }} />
                   ))}
                </div>
             </div>
          </div>
        )}
        {(phase === 'prism' || phase === 'explode') && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-8">
             <div className={`relative w-32 h-32 animate-[spinAppear_1.5s_cubic-bezier(0.34,1.56,0.64,1)_forwards]`}>
                <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_50px_rgba(99,102,241,0.5)]">
                   <defs>
                      <linearGradient id="prismStroke" x1="0" y1="0" x2="1" y2="1">
                         <stop offset="0%" stopColor="#6366f1" /><stop offset="100%" stopColor="#a855f7" />
                      </linearGradient>
                   </defs>
                   <path d="M50 10 L90 85 L10 85 Z" fill="none" stroke="url(#prismStroke)" strokeWidth="4" strokeLinejoin="round" className="animate-[drawStroke_1s_ease-out_forwards]" />
                </svg>
             </div>
             <div className="text-center animate-[popIn_0.8s_cubic-bezier(0.17,0.67,0.83,0.67)_0.5s_forwards] opacity-0">
                <h1 className="text-5xl font-black text-white tracking-tighter mb-2">Arbshop Ai+</h1>
                <p className="text-sm text-indigo-400 font-mono tracking-[0.3em] uppercase">AI Product Visualization</p>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

// --- UI Components ---

const NavButton: React.FC<{ icon: React.ReactNode, label: string, active: boolean, onClick: () => void, number?: number }> = ({ icon, label, active, onClick, number }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 group
      ${active ? 'bg-indigo-500/10 text-white border-l-2 border-indigo-500' : 'text-zinc-500 hover:bg-zinc-900 hover:text-zinc-200'}`}
  >
    <span className={`${active ? 'text-indigo-400' : 'text-zinc-600 group-hover:text-zinc-400'} transition-colors`}>{icon}</span>
    <span className="font-medium text-sm tracking-wide flex-1 text-left">{label}</span>
    {number !== undefined && (
      <span className={`text-xs font-bold font-mono px-1.5 py-0.5 rounded min-w-[1.5rem] text-center transition-colors ${active ? 'bg-indigo-500 text-white' : 'bg-zinc-800 text-zinc-500'}`}>{number}</span>
    )}
  </button>
);

const WorkflowStepper = ({ currentView, onViewChange }: { currentView: AppView, onViewChange: (view: AppView) => void }) => {
  const steps = [
    { id: 'assets', label: 'Upload Assets', number: 1 },
    { id: 'studio', label: 'Design Mockup', number: 2 },
    { id: 'review', label: 'Review AI Listing', number: 3 },
  ];
  const viewOrder = ['assets', 'studio', 'review', 'gallery'];
  const currentIndex = viewOrder.indexOf(currentView);
  const progress = Math.max(0, (currentIndex / (steps.length - 1)) * 100);

  return (
    <div className="w-full max-w-2xl mx-auto mb-12 hidden md:block animate-fade-in px-4">
      <div className="relative">
         <div className="absolute top-1/2 left-0 right-0 h-1 bg-zinc-800 -translate-y-1/2 rounded-full"></div>
         <div className="absolute top-1/2 left-0 h-1 bg-gradient-to-r from-indigo-600 to-purple-600 -translate-y-1/2 rounded-full transition-all duration-500 ease-out" style={{ width: `${progress}%` }}></div>
         <div className="relative flex justify-between w-full">
            {steps.map((step, index) => {
               const isCompleted = currentIndex > index;
               const isCurrent = currentIndex === index;
               return (
                  <button key={step.id} onClick={() => onViewChange(step.id as AppView)} className={`group flex flex-col items-center focus:outline-none relative z-10 cursor-pointer`}>
                     <div className={`w-10 h-10 rounded-full flex items-center justify-center border-[3px] transition-all duration-300 bg-zinc-950 ${isCurrent ? 'border-indigo-500 text-white shadow-[0_0_20px_rgba(99,102,241,0.5)] scale-110' : isCompleted ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-zinc-800 text-zinc-600 group-hover:border-zinc-600 group-hover:text-zinc-400'}`}>
                        {isCompleted ? <Check size={18} strokeWidth={3} /> : <span className="text-sm font-bold font-mono">{step.number}</span>}
                     </div>
                     <span className={`absolute top-14 text-xs font-medium tracking-wider transition-all duration-300 whitespace-nowrap ${isCurrent ? 'text-indigo-400 opacity-100 transform translate-y-0' : isCompleted ? 'text-zinc-400 opacity-80' : 'text-zinc-600 opacity-60 group-hover:opacity-100'}`}>{step.label}</span>
                  </button>
               )
            })}
         </div>
      </div>
    </div>
  )
};

const AssetSection = ({ title, icon, type, assets, onAdd, onRemove, validateApiKey, onApiError }: { title: string, icon: React.ReactNode, type: 'logo' | 'product', assets: Asset[], onAdd: (a: Asset) => void, onRemove: (id: string) => void, validateApiKey: () => Promise<boolean>, onApiError: (e: any) => void }) => {
  const [mode, setMode] = useState<'upload' | 'generate' | 'none'>('upload');
  const [genPrompt, setGenPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!genPrompt) return;
    if (!(await validateApiKey())) return;
    setIsGenerating(true);
    try {
      const b64 = await generateAsset(genPrompt, type);
      onAdd({ id: Math.random().toString(36).substring(7), type, name: `AI Generated ${type}`, data: b64, mimeType: 'image/png' });
      setGenPrompt('');
    } catch (e: any) {
      console.error(e);
      onApiError(e);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="glass-panel p-6 rounded-2xl h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold flex items-center gap-2">{icon} {title}</h2>
          <span className="text-xs bg-zinc-800 px-2 py-1 rounded text-zinc-400">{assets.length} items</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6 overflow-y-auto max-h-[400px] pr-2">
          {assets.map(asset => (
            <div key={asset.id} className="relative group aspect-square bg-zinc-900 rounded-lg overflow-hidden border border-zinc-700">
                <img src={asset.data} className="w-full h-full object-contain p-2" alt={asset.name} />
                <button onClick={() => onRemove(asset.id)} className="absolute top-1 right-1 p-1 bg-red-500/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={12} /></button>
            </div>
          ))}
          {assets.length === 0 && <div className="col-span-2 sm:col-span-3 flex flex-col items-center justify-center h-32 text-zinc-500 border border-dashed border-zinc-800 rounded-lg"><p className="text-sm">No {type}s yet</p></div>}
      </div>
      <div className="mt-auto pt-4 border-t border-zinc-800">
        <div className="flex gap-4 mb-4">
           <button onClick={() => setMode('upload')} className={`text-sm font-medium pb-1 border-b-2 transition-colors ${mode === 'upload' ? 'border-indigo-500 text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}>Upload</button>
           <button onClick={() => setMode('generate')} className={`text-sm font-medium pb-1 border-b-2 transition-colors ${mode === 'generate' ? 'border-indigo-500 text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}>Generate with AI</button>
        </div>
        {mode === 'upload' ? <FileUploader label={`Upload ${type}`} onFileSelect={(f) => {
              const reader = new FileReader();
              reader.onload = (e) => { onAdd({ id: Math.random().toString(36).substring(7), type, name: f.name, data: e.target?.result as string, mimeType: f.type }); };
              reader.readAsDataURL(f);
           }} /> : <div className="space-y-3">
              <textarea value={genPrompt} onChange={(e) => setGenPrompt(e.target.value)} placeholder={`Describe the ${type} you want...`} className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-base text-white focus:ring-2 focus:ring-indigo-500 resize-none h-24 placeholder:text-zinc-600" />
              <Button onClick={handleGenerate} isLoading={isGenerating} disabled={!genPrompt} className="w-full" icon={<Sparkles size={16} />}>Generate {type}</Button>
           </div>}
      </div>
    </div>
  );
};

// --- Review Board View ---

const ReviewBoard = ({ 
  mockups, 
  onSaveVariation, 
  onSync, 
  onDone,
  onRegenerateMetadata
}: { 
  mockups: GeneratedMockup[], 
  onSaveVariation: (id: string, metadata: WooProductData) => void,
  onSync: (mockup: GeneratedMockup) => void,
  onDone: () => void,
  onRegenerateMetadata: (mockup: GeneratedMockup, instruction?: string) => Promise<void>
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const current = mockups[selectedIndex];
  const [localMetadata, setLocalMetadata] = useState<WooProductData | null>(current?.metadata || null);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [refinementText, setRefinementText] = useState('');

  useEffect(() => {
    if (current?.metadata) setLocalMetadata(current.metadata);
  }, [selectedIndex, current]);

  const handleLocalChange = (field: keyof WooProductData, value: any) => {
    if (!localMetadata) return;
    const updated = { ...localMetadata, [field]: value };
    setLocalMetadata(updated);
    onSaveVariation(current.id, updated);
  };

  const handleRegen = async () => {
    setIsRegenerating(true);
    try {
      await onRegenerateMetadata(current, refinementText);
      setRefinementText('');
    } finally {
      setIsRegenerating(false);
    }
  };

  return (
    <div className="animate-fade-in space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-white">Review AI Details</h2>
          <p className="text-zinc-500 text-sm">Refine your listing details before saving to the gallery or syncing.</p>
        </div>
        <Button onClick={onDone} icon={<Check size={18}/>}>Finish Review</Button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Mockup Selector & Preview */}
        <div className="flex-1 space-y-6">
          <div className="aspect-square bg-zinc-900 rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl relative">
             <img src={current.imageUrl} className="w-full h-full object-cover" alt="Selected Variation" />
             <div className="absolute top-6 left-6 flex gap-2">
                {mockups.map((_, i) => (
                  <button 
                    key={i} 
                    onClick={() => setSelectedIndex(i)}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs transition-all border
                      ${selectedIndex === i 
                        ? 'bg-indigo-600 border-indigo-500 text-white scale-110' 
                        : 'bg-zinc-950/80 border-zinc-700 text-zinc-500 hover:text-white'}`}
                  >
                    {i + 1}
                  </button>
                ))}
             </div>
          </div>
        </div>

        {/* Refinement Panel */}
        <div className="w-full lg:w-[400px] glass-panel p-6 rounded-3xl border-l-4 border-l-indigo-600 space-y-6">
           {isRegenerating ? (
             <div className="py-20 flex flex-col items-center justify-center text-center">
                <Loader2 size={40} className="animate-spin text-indigo-500 mb-4" />
                <p className="text-indigo-400 font-mono text-xs uppercase tracking-widest">Regenerating AI Metadata...</p>
             </div>
           ) : localMetadata ? (
             <div className="space-y-4 animate-fade-in">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Product Name</label>
                  <input 
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white font-bold focus:border-indigo-500 outline-none transition-all"
                    value={localMetadata.name}
                    onChange={e => handleLocalChange('name', e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Price ($)</label>
                    <input 
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:border-indigo-500 outline-none font-mono"
                      value={localMetadata.regular_price}
                      onChange={e => handleLocalChange('regular_price', e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Category</label>
                    <input 
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:border-indigo-500 outline-none"
                      value={typeof localMetadata.categories[0] === 'string' ? localMetadata.categories[0] : (localMetadata.categories[0] as any).name || ''}
                      onChange={e => handleLocalChange('categories', [e.target.value])}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Summary</label>
                  <textarea 
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-xs text-zinc-300 outline-none focus:border-indigo-500 transition-all h-20 resize-none"
                    value={localMetadata.short_description}
                    onChange={e => handleLocalChange('short_description', e.target.value)}
                  />
                </div>

                <div className="space-y-3 pt-4 border-t border-zinc-800">
                   <div className="flex items-center gap-2 text-indigo-400">
                      <Sparkles size={14} />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Refine with AI</span>
                   </div>
                   <div className="flex gap-2">
                     <input 
                        className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white outline-none focus:ring-1 focus:ring-indigo-500"
                        placeholder="e.g. 'More playful tone'"
                        value={refinementText}
                        onChange={e => setRefinementText(e.target.value)}
                     />
                     <Button size="sm" variant="secondary" onClick={handleRegen} disabled={!refinementText}>Regen</Button>
                   </div>
                </div>

                <div className="pt-6 flex gap-3">
                  <Button className="flex-1" variant="primary" icon={<ShoppingCart size={16}/>} onClick={() => onSync(current)}>Sync Now</Button>
                  <Button variant="outline" icon={<Download size={16}/>} onClick={() => {
                    const link = document.createElement('a');
                    link.href = current.imageUrl;
                    link.download = `mockup-${current.id}.png`;
                    link.click();
                  }}></Button>
                </div>
             </div>
           ) : null}
        </div>
      </div>
    </div>
  );
};

// --- Preview Overlay with Zoom & Pan ---

const PreviewOverlay = ({ mockup, onClose, onSync }: { mockup: GeneratedMockup, onClose: () => void, onSync: () => void }) => {
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const handleZoomIn = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setZoom(prev => Math.min(prev + 0.5, 4));
  };

  const handleZoomOut = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setZoom(prev => Math.max(prev - 0.5, 1));
  };

  const handleReset = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setZoom(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoom <= 1) return;
    setIsDragging(true);
    dragStart.current = { x: e.clientX - position.x, y: e.clientY - position.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div className="relative max-w-6xl w-full h-full flex flex-col items-center justify-center" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 md:top-0 md:-right-12 p-2 bg-zinc-800 text-white rounded-full hover:bg-zinc-700 transition-colors z-50 border border-zinc-700"><X size={24} /></button>
        
        <div 
          className={`relative w-full flex-1 flex items-center justify-center overflow-hidden rounded-lg bg-zinc-950/50 
            ${zoom > 1 ? 'cursor-grab' : 'cursor-default'} ${isDragging ? 'cursor-grabbing' : ''}`}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <img 
            src={mockup.imageUrl} 
            alt="Full size" 
            className="max-w-full max-h-[85vh] object-contain shadow-2xl transition-transform duration-200 ease-out select-none" 
            style={{ transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})` }}
            draggable={false}
          />
          
          {/* Zoom Indicator */}
          {zoom > 1 && (
            <div className="absolute top-6 left-6 bg-indigo-600 text-white px-3 py-1 rounded-full text-xs font-bold font-mono shadow-lg animate-fade-in">
              {Math.round(zoom * 100)}%
            </div>
          )}
        </div>

        <div className="mt-4 bg-zinc-900/90 backdrop-blur border border-zinc-700 px-6 py-3 rounded-full flex items-center gap-4">
           <div className="flex flex-col max-w-[200px] md:max-w-md">
             <p className="text-sm font-bold text-white truncate">{mockup.metadata?.name || "Mockup"}</p>
             <p className="text-[11px] text-zinc-500 truncate">{mockup.prompt}</p>
           </div>
           
           <div className="h-6 w-px bg-zinc-700 mx-2"></div>
           
           <div className="flex items-center gap-1">
             <button onClick={handleZoomOut} className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors" title="Zoom Out"><ZoomOut size={20}/></button>
             <button onClick={handleReset} className={`p-2 transition-colors rounded-lg font-mono text-xs font-bold ${zoom === 1 ? 'text-zinc-600' : 'text-indigo-400 hover:bg-zinc-800'}`} title="Reset Zoom">RESET</button>
             <button onClick={handleZoomIn} className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors" title="Zoom In"><ZoomIn size={20}/></button>
           </div>

           <div className="h-6 w-px bg-zinc-700 mx-2"></div>

           <Button size="sm" variant="primary" onClick={onSync} icon={<ShoppingCart size={16} />}>Refine & Sync</Button>
           <a href={mockup.imageUrl} download={`mockup-${mockup.id}.png`} className="text-indigo-400 hover:text-indigo-300 text-sm font-medium flex items-center gap-2 px-2"><Download size={16} /></a>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [view, setView] = useState<AppView>('dashboard');
  const [assets, setAssets] = useState<Asset[]>([]);
  const [generatedMockups, setGeneratedMockups] = useState<GeneratedMockup[]>([]);
  const [newGenerationBatch, setNewGenerationBatch] = useState<GeneratedMockup[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedMockup, setSelectedMockup] = useState<GeneratedMockup | null>(null);
  const [syncToWooMockup, setSyncToWooMockup] = useState<GeneratedMockup | null>(null);

  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [placedLogos, setPlacedLogos] = useState<PlacedLayer[]>([]);
  const [prompt, setPrompt] = useState('Generate a photorealistic mockup with soft studio lighting and natural product placement.');
  const [numVariations, setNumVariations] = useState<number>(1);
  const [loading, setLoading] = useState<LoadingState>({ isGenerating: false, message: '' });

  const { showApiKeyDialog, setShowApiKeyDialog, validateApiKey, handleApiKeyDialogContinue } = useApiKey();

  const handleApiError = (error: any) => {
    const errorMessage = error instanceof Error ? error.message : String(error);
    if (errorMessage.includes('Requested entity was not found') || errorMessage.includes('API_KEY_INVALID') || errorMessage.includes('403')) {
      setShowApiKeyDialog(true);
    } else {
      alert(`Operation failed: ${errorMessage}`);
    }
  };

  const canvasRef = useRef<HTMLDivElement>(null);
  const [draggedItem, setDraggedItem] = useState<{ uid: string, startX: number, startY: number, initX: number, initY: number } | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setShowIntro(false), 9000);
    return () => clearTimeout(timer);
  }, []);

  const addLogoToCanvas = (assetId: string) => {
    setPlacedLogos(prev => [...prev, { uid: Math.random().toString(36).substr(2, 9), assetId, x: 50, y: 50, scale: 1, rotation: 0 }]);
  };

  const removeLogoFromCanvas = (uid: string, e?: React.MouseEvent | React.TouchEvent) => {
    e?.stopPropagation();
    setPlacedLogos(prev => prev.filter(l => l.uid !== uid));
  };

  const handleStart = (clientX: number, clientY: number, layer: PlacedLayer) => {
    setDraggedItem({ uid: layer.uid, startX: clientX, startY: clientY, initX: layer.x, initY: layer.y });
  };

  const handleWheel = (e: React.WheelEvent, layerId: string) => {
     e.stopPropagation();
     const delta = e.deltaY > 0 ? -0.1 : 0.1;
     setPlacedLogos(prev => prev.map(l => l.uid !== layerId ? l : { ...l, scale: Math.max(0.2, Math.min(3.0, l.scale + delta)) }));
  };

  useEffect(() => {
    const handleMove = (clientX: number, clientY: number) => {
      if (!draggedItem || !canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      setPlacedLogos(prev => prev.map(l => l.uid !== draggedItem.uid ? l : { ...l, x: Math.max(0, Math.min(100, draggedItem.initX + ((clientX - draggedItem.startX) / rect.width) * 100)), y: Math.max(0, Math.min(100, draggedItem.initY + ((clientY - draggedItem.startY) / rect.height) * 100)) }));
    };
    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const onMouseUp = () => setDraggedItem(null);
    const onTouchMove = (e: TouchEvent) => { if (draggedItem) { e.preventDefault(); handleMove(e.touches[0].clientX, e.touches[0].clientY); } };
    const onTouchEnd = () => setDraggedItem(null);
    if (draggedItem) {
      window.addEventListener('mousemove', onMouseMove); window.addEventListener('mouseup', onMouseUp);
      window.addEventListener('touchmove', onTouchMove, { passive: false }); window.addEventListener('touchend', onTouchEnd);
    }
    return () => {
      window.removeEventListener('mousemove', onMouseMove); window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('touchmove', onTouchMove); window.removeEventListener('touchend', onTouchEnd);
    };
  }, [draggedItem]);

  const handleGenerate = async () => {
    if (!selectedProductId || placedLogos.length === 0) return;
    const product = assets.find(a => a.id === selectedProductId);
    if (!product) return;
    const layers = placedLogos.map(layer => { const asset = assets.find(a => a.id === layer.assetId); return asset ? { asset, placement: layer } : null; }).filter(Boolean) as { asset: Asset, placement: PlacedLayer }[];
    
    if (!(await validateApiKey())) return;

    setLoading({ isGenerating: true, message: `Starting generation of ${numVariations} mockup(s)...` });
    
    const basePrompt = prompt.trim() || 'Photorealistic product mockup with soft studio lighting, natural surface warping, and professional perspective.';

    try {
      const results: GeneratedMockup[] = [];
      for (let i = 0; i < numVariations; i++) {
        setLoading(prev => ({ ...prev, message: `Generating mockup ${i + 1} of ${numVariations}...` }));
        const variationInstruction = numVariations > 1 ? `${basePrompt}. Variation #${i + 1}.` : basePrompt;
        const resultImage = await generateMockup(product, layers, variationInstruction);
        
        setLoading(prev => ({ ...prev, message: `Analyzing image ${i + 1} for AI Listing...` }));
        const metadata = await generateProductMetadata(resultImage, variationInstruction);

        results.push({ 
          id: Math.random().toString(36).substring(7), 
          imageUrl: resultImage, 
          prompt: variationInstruction, 
          createdAt: Date.now(), 
          layers: [...placedLogos], 
          productId: selectedProductId,
          metadata: metadata
        });
      }
      setGeneratedMockups(prev => [...results, ...prev]);
      setNewGenerationBatch(results);
      setView('review'); // Transition to review for refinement
    } catch (e: any) { 
      handleApiError(e); 
    } finally { 
      setLoading({ isGenerating: false, message: '' }); 
    }
  };

  const handleRegenerateMetadata = async (mockup: GeneratedMockup, instruction?: string) => {
    const updatedMetadata = await generateProductMetadata(mockup.imageUrl, mockup.prompt, instruction);
    
    // Update both states
    const updater = (m: GeneratedMockup) => m.id === mockup.id ? { ...m, metadata: updatedMetadata } : m;
    setGeneratedMockups(prev => prev.map(updater));
    setNewGenerationBatch(prev => prev.map(updater));
  };

  const handleSaveVariationRefinement = (id: string, metadata: WooProductData) => {
    const updater = (m: GeneratedMockup) => m.id === id ? { ...m, metadata } : m;
    setGeneratedMockups(prev => prev.map(updater));
    setNewGenerationBatch(prev => prev.map(updater));
  };

  if (showIntro) return <IntroSequence onComplete={() => setShowIntro(false)} />;

  return (
    <div className="min-h-screen bg-black text-zinc-100 font-sans flex overflow-hidden relative">
      {showApiKeyDialog && <ApiKeyDialog onContinue={handleApiKeyDialogContinue} />}
      {syncToWooMockup && <WooCommerceSyncModal mockup={syncToWooMockup} onClose={() => setSyncToWooMockup(null)} />}

      <aside className="w-64 border-r border-zinc-800 bg-zinc-950/50 hidden md:flex flex-col">
        <div className="h-16 border-b border-zinc-800 flex items-center px-6"><Package className="text-indigo-500 mr-2" /><span className="font-bold text-lg tracking-tight">Arbshop Ai+</span></div>
        <div className="p-4 space-y-2 flex-1">
          <NavButton icon={<Layout size={18} />} label="Dashboard" active={view === 'dashboard'} onClick={() => setView('dashboard')} />
          <NavButton icon={<Box size={18} />} label="Assets" active={view === 'assets'} number={assets.length} onClick={() => setView('assets')} />
          <NavButton icon={<Wand2 size={18} />} label="Studio" active={view === 'studio'} onClick={() => setView('studio')} />
          <NavButton icon={<History size={18} />} label="Review Listing" active={view === 'review'} onClick={() => setView('review')} />
          <NavButton icon={<ImageIcon size={18} />} label="Gallery" active={view === 'gallery'} number={generatedMockups.length} onClick={() => setView('gallery')} />
        </div>
      </aside>

      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-zinc-950 border-b border-zinc-800 flex items-center justify-between px-4 z-50">
        <div className="flex items-center"><Package className="text-indigo-500 mr-2" /><span className="font-bold text-lg">Arbshop Ai+</span></div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-zinc-400 hover:text-white">{isMobileMenuOpen ? <X /> : <Menu />}</button>
      </div>

      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-16 z-40 bg-black/95 backdrop-blur-xl p-4 animate-fade-in flex flex-col">
          <div className="space-y-2">
            {['dashboard', 'assets', 'studio', 'review', 'gallery'].map((v) => (
              <NavButton key={v} icon={v === 'dashboard' ? <Layout size={18}/> : v === 'assets' ? <Box size={18}/> : v === 'studio' ? <Wand2 size={18}/> : v === 'review' ? <History size={18}/> : <ImageIcon size={18}/>} label={v.charAt(0).toUpperCase() + v.slice(1)} active={view === v} onClick={() => { setView(v as AppView); setIsMobileMenuOpen(false); }} />
            ))}
          </div>
        </div>
      )}

      {selectedMockup && (
        <PreviewOverlay 
          mockup={selectedMockup} 
          onClose={() => setSelectedMockup(null)} 
          onSync={() => { setSyncToWooMockup(selectedMockup); setSelectedMockup(null); }} 
        />
      )}

      <main className="flex-1 overflow-y-auto relative pt-16 md:pt-0">
        <div className="sticky top-0 z-40 h-16 bg-black/80 backdrop-blur-md border-b border-zinc-800 flex items-center justify-between px-8">
           <div className="text-sm text-zinc-400 breadcrumbs"><span className="opacity-50">App</span> <span className="mx-2">/</span> <span className="text-white capitalize">{view}</span></div>
           <Button size="sm" variant="ghost" icon={<Sparkles size={16}/>}>Credits: ∞</Button>
        </div>

        <div className="max-w-6xl mx-auto p-6 md:p-12">
           {view === 'dashboard' && (
              <div className="animate-fade-in space-y-8">
                 <div className="text-center py-12">
                    <h1 className="text-4xl md:text-6xl font-black mb-6 text-white">Create Realistic <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500">Merchandise Mockups</span></h1>
                    <p className="text-zinc-400 text-lg max-w-2xl mx-auto mb-10">Upload logos and products, let AI composite them perfectly, and sync directly to your WooCommerce store.</p>
                    <div className="flex justify-center gap-4">
                      <Button size="lg" onClick={() => setView('assets')} icon={<ArrowRight size={20} />}>Start Creating</Button>
                    </div>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[{ icon: <Box className="text-indigo-400" />, title: 'Asset Mgmt', desc: 'Logos and product bases.' }, { icon: <Wand2 className="text-purple-400" />, title: 'AI Compositing', desc: 'Smart surface mapping.' }, { icon: <Globe className="text-pink-400" />, title: 'WooCommerce Sync', desc: 'Push directly to WordPress.' }].map((feat, i) => (
                       <div key={i} className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 hover:border-indigo-500/30 transition-colors">
                          <div className="mb-4 p-3 bg-zinc-900 w-fit rounded-lg">{feat.icon}</div>
                          <h3 className="text-xl font-bold mb-2">{feat.title}</h3>
                          <p className="text-zinc-500">{feat.desc}</p>
                       </div>
                    ))}
                 </div>
              </div>
           )}

           {view === 'assets' && (
              <div className="animate-fade-in">
                <WorkflowStepper currentView="assets" onViewChange={setView} />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <AssetSection title="Products" icon={<Box size={20} />} type="product" assets={assets.filter(a => a.type === 'product')} onAdd={a => setAssets(prev => [...prev, a])} onRemove={id => setAssets(prev => prev.filter(a => a.id !== id))} validateApiKey={validateApiKey} onApiError={handleApiError} />
                  <AssetSection title="Logos & Graphics" icon={<Layers size={20} />} type="logo" assets={assets.filter(a => a.type === 'logo')} onAdd={a => setAssets(prev => [...prev, a])} onRemove={id => setAssets(prev => prev.filter(a => a.id !== id))} validateApiKey={validateApiKey} onApiError={handleApiError} />
                </div>
                <div className="mt-8 flex justify-end"><Button onClick={() => setView('studio')} disabled={assets.length < 2} icon={<ArrowRight size={16} />}>Continue to Studio</Button></div>
              </div>
           )}

           {view === 'studio' && (
             <div className="animate-fade-in h-[calc(100vh-8rem)] md:h-[calc(100vh-12rem)] flex flex-col-reverse lg:flex-row gap-4 lg:gap-6">
                <div className="w-full lg:w-80 flex flex-col gap-6 glass-panel p-6 rounded-2xl overflow-y-auto">
                   <div>
                      <h3 className="text-sm font-bold text-zinc-300 uppercase mb-4">1. Product</h3>
                      <div className="grid grid-cols-3 gap-2">
                         {assets.filter(a => a.type === 'product').map(a => (
                            <div key={a.id} onClick={() => setSelectedProductId(a.id)} className={`aspect-square rounded-lg border-2 p-1 ${selectedProductId === a.id ? 'border-indigo-500 bg-indigo-500/20' : 'border-zinc-700 bg-zinc-900'}`} title={a.name}><img src={a.data} className="w-full h-full object-contain" alt={a.name} /></div>
                         ))}
                      </div>
                   </div>
                   <div>
                      <h3 className="text-sm font-bold text-zinc-300 uppercase mb-4">2. Add Logos</h3>
                      <div className="grid grid-cols-3 gap-2">
                         {assets.filter(a => a.type === 'logo').map(a => (
                            <div key={a.id} onClick={() => addLogoToCanvas(a.id)} className="relative aspect-square rounded-lg border-2 border-zinc-700 bg-zinc-900" title={a.name}><img src={a.data} className="w-full h-full object-contain" alt={a.name} /></div>
                         ))}
                      </div>
                   </div>
                   <div>
                      <h3 className="text-sm font-bold text-zinc-300 uppercase mb-4">3. Custom Prompt</h3>
                      <textarea className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm h-20 mb-4 focus:ring-1 focus:ring-indigo-500 outline-none" placeholder="E.g. Blend into fabric, soft lighting..." value={prompt} onChange={e => setPrompt(e.target.value)} />
                      
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <label className="text-xs font-bold text-zinc-500 uppercase">Variations</label>
                          <span className="text-xs font-mono text-indigo-400 font-bold">{numVariations}</span>
                        </div>
                        <div className="flex gap-2">
                          {[1, 2, 3, 4].map(n => (
                            <button key={n} onClick={() => setNumVariations(n)} className={`flex-1 py-1.5 rounded-md border text-xs font-bold transition-all ${numVariations === n ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-700'}`}>
                              {n}x
                            </button>
                          ))}
                        </div>
                      </div>
                   </div>
                   <Button onClick={handleGenerate} isLoading={loading.isGenerating} disabled={!selectedProductId || placedLogos.length === 0} size="lg" className="mt-auto shadow-[0_0_30px_rgba(99,102,241,0.3)] hover:shadow-indigo-500/40" icon={<Wand2 size={18} />}>
                    {numVariations > 1 ? `Foundry ${numVariations}x Variations` : 'Forge Photorealistic Mockup'}
                   </Button>
                </div>

                <div className="h-[45vh] lg:h-auto lg:flex-1 glass-panel rounded-2xl flex items-center justify-center bg-zinc-900 relative overflow-hidden select-none">
                   {loading.isGenerating && <div className="absolute inset-0 z-20 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center"><div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div><p className="text-indigo-400 font-mono px-8 text-center">{loading.message}</p></div>}
                   {selectedProductId ? (
                      <div ref={canvasRef} className="relative w-full h-full max-h-[600px] p-4">
                         <img src={assets.find(a => a.id === selectedProductId)?.data} className="w-full h-full object-contain pointer-events-none" draggable={false} alt="Preview" />
                         {placedLogos.map((layer) => (
                               <div key={layer.uid} className="absolute cursor-move group z-10" style={{ left: `${layer.x}%`, top: `${layer.y}%`, transform: `translate(-50%, -50%) scale(${layer.scale})`, width: '15%', aspectRatio: '1/1' }} onMouseDown={e => { e.preventDefault(); handleStart(e.clientX, e.clientY, layer); }} onTouchStart={e => handleStart(e.touches[0].clientX, e.touches[0].clientY, layer)} onWheel={e => handleWheel(e, layer.uid)}>
                                  <button onClick={e => removeLogoFromCanvas(layer.uid, e)} className="absolute -top-4 -right-4 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"><X size={12} /></button>
                                  <img src={assets.find(a => a.id === layer.assetId)?.data} className="w-full h-full object-contain" draggable={false} alt="layer" />
                               </div>
                         ))}
                      </div>
                   ) : <div className="text-center text-zinc-600"><Shirt size={64} className="mx-auto mb-4 opacity-20" /><p>Select a product to start</p></div>}
                </div>
             </div>
           )}

           {view === 'review' && newGenerationBatch.length > 0 && (
             <ReviewBoard 
               mockups={newGenerationBatch} 
               onSaveVariation={handleSaveVariationRefinement}
               onSync={(m) => setSyncToWooMockup(m)}
               onDone={() => setView('gallery')}
               onRegenerateMetadata={handleRegenerateMetadata}
             />
           )}

           {view === 'gallery' && (
              <div className="animate-fade-in">
                 <div className="flex items-center justify-between mb-8">
                    <div>
                      <h2 className="text-2xl font-bold">Your Design Gallery</h2>
                      <p className="text-xs text-zinc-500 mt-1">Ready for production? Sync your designs to WooCommerce.</p>
                    </div>
                    <Button variant="outline" onClick={() => setView('studio')} icon={<Plus size={16}/>}>New Design</Button>
                 </div>
                 {generatedMockups.length === 0 ? (
                    <div className="py-20 text-center glass-panel rounded-3xl border-dashed border-zinc-800">
                      <ImageIcon size={64} className="mx-auto mb-4 text-zinc-800" />
                      <h3 className="text-xl font-bold text-zinc-400">No mockups yet</h3>
                      <p className="text-zinc-600 mb-8">Go to the Studio to create your first design.</p>
                      <Button onClick={() => setView('studio')}>Go to Studio</Button>
                    </div>
                 ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                      {generatedMockups.map(mockup => (
                        <div key={mockup.id} className="group glass-panel rounded-2xl overflow-hidden flex flex-col border border-zinc-800 hover:border-indigo-500/50 transition-colors">
                            <div className="aspect-square bg-zinc-900 relative overflow-hidden">
                              <img src={mockup.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Mockup" />
                              <div className="absolute top-3 right-3 z-10">
                                {mockup.metadata && (
                                  <div className="bg-indigo-600/90 text-[10px] text-white px-2 py-1 rounded-full flex items-center gap-1 font-bold shadow-lg animate-pulse">
                                    <Sparkle size={10} /> AI Ready
                                  </div>
                                )}
                              </div>
                              <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center gap-3 p-6 text-center">
                                  <Button className="w-full" variant="primary" icon={<ShoppingCart size={16}/>} onClick={() => setSyncToWooMockup(mockup)}>Refine & Sync</Button>
                                  <div className="flex gap-2 w-full">
                                    <Button className="flex-1" variant="secondary" size="sm" icon={<Search size={16}/>} onClick={() => setSelectedMockup(mockup)}>Inspect</Button>
                                    <a href={mockup.imageUrl} download={`mockup-${mockup.id}.png`} className="flex-1">
                                      <Button className="w-full" variant="outline" size="sm" icon={<Download size={16}/>}>Save</Button>
                                    </a>
                                  </div>
                              </div>
                            </div>
                            <div className="p-5 flex-1 flex flex-col justify-between bg-zinc-950/40">
                              <div>
                                <h3 className="text-sm font-bold text-white mb-1 line-clamp-1">{mockup.metadata?.name || "Processing..."}</h3>
                                <p className="text-[11px] text-zinc-500 line-clamp-2 h-8 overflow-hidden">{mockup.metadata?.short_description || mockup.prompt}</p>
                              </div>
                              <div className="mt-4 flex items-center justify-between">
                                <p className="text-[10px] text-zinc-600 font-mono flex items-center gap-1"><History size={10} /> {new Date(mockup.createdAt).toLocaleDateString()}</p>
                                {mockup.metadata?.regular_price && (
                                  <span className="text-xs font-bold text-indigo-400">${mockup.metadata.regular_price}</span>
                                )}
                              </div>
                            </div>
                        </div>
                      ))}
                    </div>
                 )}
              </div>
           )}
        </div>
      </main>
    </div>
  );
}
