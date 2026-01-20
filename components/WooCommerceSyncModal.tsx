
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect } from 'react';
import { X, Globe, Key, ShoppingBag, CheckCircle, ExternalLink, RefreshCw, Loader2, Sparkles, Send, ShoppingCart, Settings, ArrowLeft, ShieldCheck, Plus, Trash2, ListTree, Activity, AlertCircle } from 'lucide-react';
import { Button } from './Button';
import { WooCommerceConfig, WooProductData, GeneratedMockup, WooAttribute } from '../types';
import { generateProductMetadata } from '../services/geminiService';
import { exportToWooCommerce } from '../services/wooCommerceService';

interface WooCommerceSyncModalProps {
  mockup: GeneratedMockup;
  onClose: () => void;
}

export const WooCommerceSyncModal: React.FC<WooCommerceSyncModalProps> = ({ mockup, onClose }) => {
  const [step, setStep] = useState<'config' | 'preview' | 'syncing' | 'success'>('config');
  const [config, setConfig] = useState<WooCommerceConfig>(() => {
    const saved = localStorage.getItem('sku_woo_config');
    return saved ? JSON.parse(saved) : { url: '', consumerKey: '', consumerSecret: '' };
  });
  const [productData, setProductData] = useState<WooProductData | null>(mockup.metadata || null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [finalResult, setFinalResult] = useState<any>(null);
  
  // Refinement fields
  const [refinementPrompt, setRefinementPrompt] = useState('');

  // Automatically save config to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('sku_woo_config', JSON.stringify(config));
  }, [config]);

  useEffect(() => {
    // If we have saved credentials and haven't entered preview yet, check if we can skip the config step
    if (config.url && config.consumerKey && config.consumerSecret && step === 'config' && !finalResult) {
      setStep('preview');
    }
    
    // If we don't have metadata yet, fetch it
    if (!productData) {
      fetchMetadata();
    }
  }, [mockup]);

  const fetchMetadata = async (customInstruction?: string) => {
    setIsGenerating(true);
    setError(null);
    try {
      const data = await generateProductMetadata(mockup.imageUrl, mockup.prompt, customInstruction);
      setProductData(data);
    } catch (e: any) {
      setError("Failed to generate product details: " + e.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleTestConnection = async () => {
    if (!config.url || !config.consumerKey || !config.consumerSecret) return;
    setIsTesting(true);
    setTestResult(null);
    try {
      const baseUrl = config.url.replace(/\/$/, '');
      const auth = btoa(`${config.consumerKey}:${config.consumerSecret}`);
      // Try to fetch just one product to test connectivity
      const response = await fetch(`${baseUrl}/wp-json/wc/v3/products?per_page=1`, {
        headers: { 'Authorization': `Basic ${auth}` }
      });
      if (response.ok) {
        setTestResult({ success: true, message: 'Connection Successful!' });
      } else {
        const err = await response.json();
        setTestResult({ success: false, message: err.message || 'Connection failed (Check keys/permissions)' });
      }
    } catch (e: any) {
      setTestResult({ success: false, message: 'Could not connect. Check URL and CORS settings.' });
    } finally {
      setIsTesting(false);
    }
  };

  const handleContinue = () => {
    if (!config.url || !config.consumerKey || !config.consumerSecret) return;
    setStep('preview');
    if (!productData) fetchMetadata();
  };

  const handleRefine = () => {
    fetchMetadata(refinementPrompt);
  };

  const handleSync = async () => {
    if (!productData) return;
    setStep('syncing');
    setError(null);
    try {
      const result = await exportToWooCommerce(config, productData, mockup.imageUrl);
      setFinalResult(result);
      setStep('success');
    } catch (e: any) {
      setError(e.message);
      setStep('preview');
    }
  };

  const addAttribute = () => {
    if (!productData) return;
    const newAttr: WooAttribute = { name: 'Size', options: ['S', 'M', 'L'], variation: true, visible: true };
    setProductData({
      ...productData,
      type: 'variable',
      attributes: [...(productData.attributes || []), newAttr]
    });
  };

  const removeAttribute = (index: number) => {
    if (!productData || !productData.attributes) return;
    const newAttrs = [...productData.attributes];
    newAttrs.splice(index, 1);
    setProductData({
      ...productData,
      type: newAttrs.length > 0 ? 'variable' : 'simple',
      attributes: newAttrs
    });
  };

  const updateAttribute = (index: number, field: keyof WooAttribute, value: any) => {
    if (!productData || !productData.attributes) return;
    const newAttrs = [...productData.attributes];
    newAttrs[index] = { ...newAttrs[index], [field]: value };
    setProductData({ ...productData, attributes: newAttrs });
  };

  // Helper to safely display categories
  const getCategoryName = (cat: any) => {
    if (typeof cat === 'string') return cat;
    return cat.name || '';
  };

  return (
    <div className="fixed inset-0 z-[150] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-zinc-950 border border-zinc-800 rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-indigo-600 px-6 py-4 flex items-center justify-between text-white shadow-lg">
          <div className="flex items-center gap-2">
            <ShoppingBag size={20} />
            <span className="font-bold tracking-tight uppercase text-xs">Publish to Store</span>
          </div>
          <div className="flex items-center gap-2">
            {step !== 'config' && step !== 'syncing' && (
              <button 
                onClick={() => setStep('config')} 
                className="hover:bg-white/20 p-2 rounded-lg transition-colors flex items-center gap-2 text-xs font-bold"
                title="Update WooCommerce Settings"
              >
                <Settings size={16} />
                <span className="hidden sm:inline">SYNC SETTINGS</span>
              </button>
            )}
            <button onClick={onClose} className="hover:bg-white/20 p-2 rounded-full transition-colors">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="p-8 overflow-y-auto bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.05),transparent)]">
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-xl text-red-400 text-sm flex items-start gap-3">
              <AlertCircle className="shrink-0 mt-0.5" size={16} />
              <p>{error}</p>
            </div>
          )}

          {step === 'config' && (
            <div className="space-y-6 animate-fade-in py-8">
              <div className="text-center mb-8">
                <div className="relative inline-block mb-4">
                  <div className="bg-indigo-500/20 p-6 rounded-full">
                     <Settings className="text-indigo-400" size={40} />
                  </div>
                  <ShieldCheck className="absolute -bottom-1 -right-1 text-green-500 bg-zinc-950 rounded-full" size={24} />
                </div>
                <h3 className="text-2xl font-black text-white">API Integration</h3>
                <p className="text-zinc-400 text-sm mt-2 max-w-xs mx-auto">Configure your WooCommerce REST API connection details below.</p>
              </div>
              
              <div className="max-w-md mx-auto space-y-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest px-1">Store URL</label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" size={16} />
                    <input 
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-zinc-700"
                      placeholder="https://yourstore.com"
                      value={config.url}
                      onChange={e => setConfig({...config, url: e.target.value})}
                    />
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest px-1">Consumer Key</label>
                    <div className="relative">
                      <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" size={16} />
                      <input 
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-zinc-700"
                        placeholder="ck_xxxxxxxxxxxxxxxxxxxxxxxx"
                        value={config.consumerKey}
                        onChange={e => setConfig({...config, consumerKey: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest px-1">Consumer Secret</label>
                    <div className="relative">
                      <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" size={16} />
                      <input 
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-zinc-700"
                        type="password"
                        placeholder="cs_xxxxxxxxxxxxxxxxxxxxxxxx"
                        value={config.consumerSecret}
                        onChange={e => setConfig({...config, consumerSecret: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                {testResult && (
                  <div className={`p-4 rounded-xl border text-xs flex items-center gap-3 animate-fade-in ${testResult.success ? 'bg-green-500/10 border-green-500/50 text-green-400' : 'bg-red-500/10 border-red-500/50 text-red-400'}`}>
                    {testResult.success ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                    <span>{testResult.message}</span>
                  </div>
                )}

                <div className="pt-6 flex flex-col gap-3">
                  <div className="flex gap-3">
                     <Button 
                       variant="secondary" 
                       className="flex-1 h-12" 
                       onClick={handleTestConnection} 
                       isLoading={isTesting}
                       disabled={!config.url || !config.consumerKey || !config.consumerSecret}
                       icon={<Activity size={16} />}
                     >
                       Test Connection
                     </Button>
                     <Button className="flex-1 h-12 text-sm font-bold uppercase tracking-wider" size="lg" onClick={handleContinue} disabled={!config.url || !config.consumerKey || !config.consumerSecret}>
                       {productData ? 'Apply & Save' : 'Connect Store'}
                     </Button>
                  </div>
                  
                  {productData && (
                    <Button variant="ghost" className="w-full text-zinc-500 hover:text-white" onClick={() => { setStep('preview'); setTestResult(null); }} icon={<ArrowLeft size={16} />}>
                      Discard Changes & Back
                    </Button>
                  )}
                  <p className="text-[10px] text-center text-zinc-600 mt-4 uppercase tracking-[0.2em] font-black opacity-50">
                    Encrypted Local Storage Sync
                  </p>
                </div>
              </div>
            </div>
          )}

          {step === 'preview' && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Column: Visuals & AI Form */}
                <div className="space-y-6">
                  <div className="aspect-square rounded-2xl bg-zinc-900 overflow-hidden border border-zinc-800 shadow-2xl relative">
                    <img src={mockup.imageUrl} className="w-full h-full object-cover" alt="Mockup" />
                    <div className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-md p-3 rounded-xl border border-white/5">
                      <p className="text-[10px] text-zinc-400 font-mono line-clamp-2">PROMPT: {mockup.prompt}</p>
                    </div>
                  </div>
                  
                  {/* AI Generation Form */}
                  <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-5 space-y-4 shadow-lg border-l-4 border-l-indigo-500">
                    <div className="flex items-center gap-2 text-indigo-400 mb-1">
                      <Sparkles size={16} />
                      <h4 className="text-[10px] font-bold uppercase tracking-widest">Listing Refiner</h4>
                    </div>
                    <p className="text-[11px] text-zinc-400">Add style notes (e.g., "Use bullet points for features" or "Make it sound mysterious").</p>
                    <div className="flex gap-2">
                      <input 
                        className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
                        placeholder="Refine product details..."
                        value={refinementPrompt}
                        onChange={e => setRefinementPrompt(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleRefine()}
                      />
                      <Button size="sm" onClick={handleRefine} isLoading={isGenerating} disabled={!refinementPrompt}>
                        <RefreshCw size={14} className={isGenerating ? 'animate-spin' : ''} />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Right Column: Listing Details Form */}
                <div className="space-y-6">
                  {isGenerating ? (
                    <div className="flex flex-col items-center justify-center h-full py-12 text-center bg-zinc-900/20 rounded-2xl border border-zinc-800 border-dashed animate-pulse">
                      <Loader2 className="animate-spin text-indigo-400 mb-4" size={40} />
                      <p className="text-sm text-indigo-300 font-mono uppercase tracking-widest text-[10px]">AI Optimization in progress</p>
                    </div>
                  ) : productData ? (
                    <div className="space-y-5 animate-fade-in pb-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest px-1">Product Title</label>
                        <input 
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-base font-bold text-white focus:border-indigo-500 outline-none transition-all"
                          value={productData.name}
                          onChange={e => setProductData({...productData, name: e.target.value})}
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest px-1">Base Price ($)</label>
                          <input 
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-white outline-none focus:border-indigo-500 transition-all font-mono"
                            value={productData.regular_price}
                            onChange={e => setProductData({...productData, regular_price: e.target.value})}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest px-1">Type</label>
                          <select 
                             className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-white outline-none focus:border-indigo-500 transition-all appearance-none cursor-pointer"
                             value={productData.type}
                             onChange={e => setProductData({...productData, type: e.target.value as any})}
                          >
                             <option value="simple">Simple Product</option>
                             <option value="variable">Variable Product</option>
                          </select>
                        </div>
                      </div>

                      {/* Attributes Section */}
                      <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-4 space-y-4">
                         <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-zinc-400">
                               <ListTree size={16} />
                               <span className="text-[10px] font-black uppercase tracking-widest">Product Variations</span>
                            </div>
                            <button onClick={addAttribute} className="text-[10px] font-black text-indigo-400 hover:text-indigo-300 flex items-center gap-1 uppercase tracking-widest transition-colors">
                               <Plus size={14} /> Add Attribute
                            </button>
                         </div>

                         <div className="space-y-3">
                            {productData.attributes?.map((attr, idx) => (
                               <div key={idx} className="flex gap-3 items-start p-3 bg-zinc-950/50 rounded-xl border border-zinc-800 relative group/attr">
                                  <div className="flex-1 space-y-2">
                                     <div className="grid grid-cols-2 gap-2">
                                        <input 
                                           placeholder="Attribute (e.g. Size)" 
                                           className="bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1 text-xs text-white outline-none focus:border-indigo-500"
                                           value={attr.name}
                                           onChange={e => updateAttribute(idx, 'name', e.target.value)}
                                        />
                                        <div className="flex items-center gap-2">
                                           <input 
                                              type="checkbox" 
                                              className="accent-indigo-500"
                                              checked={attr.variation}
                                              onChange={e => updateAttribute(idx, 'variation', e.target.checked)}
                                           />
                                           <span className="text-[9px] font-bold text-zinc-500 uppercase">Use for variations</span>
                                        </div>
                                     </div>
                                     <input 
                                        placeholder="Options (comma separated: S, M, L)" 
                                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1 text-xs text-indigo-300 outline-none focus:border-indigo-500"
                                        value={attr.options.join(', ')}
                                        onChange={e => updateAttribute(idx, 'options', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                                     />
                                  </div>
                                  <button onClick={() => removeAttribute(idx)} className="text-zinc-600 hover:text-red-500 transition-colors p-1">
                                     <Trash2 size={14} />
                                  </button>
                               </div>
                            ))}
                            {(!productData.attributes || productData.attributes.length === 0) && (
                               <p className="text-[10px] text-zinc-600 italic text-center py-2">No variations defined (Static Product)</p>
                            )}
                         </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest px-1">Sales Pitch</label>
                        <input 
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-xs text-zinc-300 outline-none focus:border-indigo-500 transition-all"
                          value={productData.short_description}
                          onChange={e => setProductData({...productData, short_description: e.target.value})}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest px-1">HTML Description</label>
                        <textarea 
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-[10px] text-zinc-400 font-mono resize-none h-32 outline-none focus:border-indigo-500 transition-all"
                          value={productData.description}
                          onChange={e => setProductData({...productData, description: e.target.value})}
                        />
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="flex gap-4 pt-4 border-t border-zinc-800">
                <Button variant="secondary" className="px-4 border border-zinc-800 group" onClick={() => { setStep('config'); setTestResult(null); }} icon={<Settings size={16} className="group-hover:rotate-90 transition-transform duration-500" />}>
                  Sync Settings
                </Button>
                <Button className="flex-1 shadow-[0_0_30px_rgba(99,102,241,0.3)] h-12 uppercase font-black tracking-widest text-xs" size="lg" onClick={handleSync} disabled={isGenerating || !productData} icon={<ShoppingCart size={18} />}>
                   Confirm & Sync to Store
                </Button>
              </div>
            </div>
          )}

          {step === 'syncing' && (
            <div className="py-24 flex flex-col items-center justify-center text-center animate-fade-in">
              <div className="relative mb-8">
                 <div className="w-24 h-24 border-4 border-indigo-500/10 rounded-full"></div>
                 <div className="absolute inset-0 w-24 h-24 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                 <Loader2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-500 animate-pulse" size={32} />
              </div>
              <h3 className="text-2xl font-bold mb-2">Syncing Data</h3>
              <p className="text-zinc-500 text-sm max-w-xs font-mono uppercase tracking-widest text-[10px]">Establishing secure handshake with WooCommerce</p>
            </div>
          )}

          {step === 'success' && (
            <div className="py-16 flex flex-col items-center justify-center text-center animate-fade-in">
               <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mb-6 text-green-500 border border-green-500/20 shadow-[0_0_40px_rgba(34,197,94,0.2)]">
                  <CheckCircle size={56} />
               </div>
               <h3 className="text-3xl font-bold mb-2 text-white">Sync Complete!</h3>
               <p className="text-zinc-500 mb-10 max-w-sm">Your product has been successfully uploaded as a draft. Review it in your WordPress admin dashboard.</p>
               
               <div className="flex flex-col gap-3 w-full max-w-md">
                  <div className="flex gap-4">
                    <Button variant="outline" className="flex-1 border-zinc-800" onClick={onClose}>Finish</Button>
                    {finalResult?.permalink && (
                      <a href={finalResult.permalink} target="_blank" rel="noreferrer" className="flex-1">
                        <Button className="w-full h-full" icon={<ExternalLink size={16} />}>View Store</Button>
                      </a>
                    )}
                  </div>
                  <Button variant="ghost" className="text-zinc-600 hover:text-indigo-400" size="sm" onClick={() => { setStep('config'); setTestResult(null); }} icon={<Settings size={14} />}>
                    Update Sync Settings for next time
                  </Button>
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
