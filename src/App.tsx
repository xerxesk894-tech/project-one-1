/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Image as ImageIcon, 
  Sparkles, 
  Wand2, 
  UserSquare2, 
  Film, 
  Download, 
  Upload, 
  Trash2, 
  Loader2,
  Heart,
  Laugh,
  Camera,
  MessageSquare,
  ChevronRight,
  ChevronLeft,
  Maximize2,
  Settings2,
  Info,
  Plus,
  X
} from 'lucide-react';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
import { cn } from './lib/utils';
import { 
  generateImage, 
  editImage, 
  enhanceImage, 
  ImageCategory 
} from './services/gemini';
import confetti from 'canvas-confetti';

type Tab = 'generate' | 'enhance' | 'face' | 'manipulate';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('generate');
  const [prompt, setPrompt] = useState('');
  const [category, setCategory] = useState<ImageCategory>('general');
  const [loading, setLoading] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Scroll animation for result section
  const { scrollYProgress } = useScroll({
    target: resultRef,
    offset: ["start end", "end start"]
  });

  const scale = useTransform(scrollYProgress, [0, 0.5], [0.8, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [0, 1]);
  const y = useTransform(scrollYProgress, [0, 0.5], [100, 0]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setUploadedImages(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleAction = async () => {
    if (!prompt && activeTab === 'generate') return;
    if (uploadedImages.length === 0 && (activeTab === 'enhance' || activeTab === 'manipulate')) return;

    setLoading(true);
    setResultImage(null);

    try {
      if (activeTab === 'generate') {
        const res = await generateImage({ prompt, category });
        setResultImage(res);
        confetti();
      } else if (activeTab === 'enhance') {
        const res = await enhanceImage(uploadedImages[0]);
        setResultImage(res);
      } else if (activeTab === 'manipulate') {
        const res = await editImage(uploadedImages, prompt || "Merge and modify these images creatively");
        setResultImage(res);
      } else if (activeTab === 'face') {
        const res = await generateImage({ 
          prompt: `A portrait of a person based on this description: ${prompt}. Focus on realistic facial features.`,
          category: 'photography'
        });
        setResultImage(res);
      }
    } catch (error) {
      console.error(error);
      alert("حدث خطأ أثناء المعالجة. يرجى المحاولة مرة أخرى.");
    } finally {
      setLoading(false);
    }
  };

  const downloadResult = () => {
    const link = document.createElement('a');
    link.href = resultImage || '';
    link.download = `ai-studio-${Date.now()}.png`;
    link.click();
  };

  const categories: { id: ImageCategory; label: string; icon: any; color: string }[] = [
    { id: 'general', label: 'عام', icon: Sparkles, color: 'text-blue-400' },
    { id: 'romantic', label: 'رومانسي', icon: Heart, color: 'text-pink-400' },
    { id: 'comedy', label: 'كوميدي', icon: Laugh, color: 'text-yellow-400' },
    { id: 'photography', label: 'فوتوغرافي', icon: Camera, color: 'text-emerald-400' },
    { id: 'memes', label: 'ميمز', icon: MessageSquare, color: 'text-orange-400' },
  ];

  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: 'generate', label: 'توليد صور', icon: ImageIcon },
    { id: 'enhance', label: 'تحسين الجودة', icon: Wand2 },
    { id: 'face', label: 'الوجوه', icon: UserSquare2 },
    { id: 'manipulate', label: 'دمج وتعديل', icon: Settings2 },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row overflow-x-hidden">
      {/* Sidebar */}
      <aside className="w-full md:w-80 bg-[#0a0a0a] border-l border-white/10 p-6 flex flex-col gap-8 z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-primary rounded-lg flex items-center justify-center">
            <Sparkles className="text-black w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">استوديو الصور</h1>
        </div>

        <nav className="flex flex-col gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-right",
                activeTab === tab.id 
                  ? "bg-white/10 text-brand-primary border border-white/10" 
                  : "text-white/60 hover:bg-white/5 hover:text-white"
              )}
            >
              <tab.icon className="w-5 h-5" />
              <span className="font-medium">{tab.label}</span>
            </button>
          ))}
        </nav>

        {activeTab === 'generate' && (
          <div className="flex flex-col gap-4">
            <label className="text-xs font-semibold uppercase tracking-wider text-white/40">التصنيف</label>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={cn(
                    "flex flex-col items-center gap-2 p-3 rounded-xl border transition-all",
                    category === cat.id
                      ? "bg-white/5 border-white/20 text-white"
                      : "border-transparent text-white/40 hover:bg-white/5"
                  )}
                >
                  <cat.icon className={cn("w-5 h-5", category === cat.id ? cat.color : "text-white/20")} />
                  <span className="text-xs">{cat.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-auto pt-6 border-t border-white/10">
          <div className="p-4 bg-white/5 rounded-xl border border-white/10">
            <p className="text-[10px] text-white/40 leading-relaxed">
              يستخدم هذا التطبيق محرك Gemini 2.5 Flash المجاني لتوليد وتعديل الصور.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative flex flex-col bg-[#050505]">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand-primary/5 blur-[120px] rounded-full" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-brand-accent/5 blur-[120px] rounded-full" />
        </div>

        <div className="flex-1 p-8 flex flex-col gap-8 max-w-5xl mx-auto w-full z-10">
          {/* Input Section */}
          <section className="glass-panel p-6 flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h2 className="text-2xl font-bold">
                {tabs.find(t => t.id === activeTab)?.label}
              </h2>
              <p className="text-white/60 text-sm">
                {activeTab === 'generate' && "اكتب وصفاً للصورة التي تريد توليدها بالذكاء الاصطناعي."}
                {activeTab === 'enhance' && "ارفع صورة تالفة أو ضعيفة الجودة لتحسينها وتوضيح معالمها."}
                {activeTab === 'face' && "توليد وجوه بشرية واقعية بناءً على أوصاف دقيقة."}
                {activeTab === 'manipulate' && "ارفع صورة واحدة أو أكثر لدمجها وتعديلها حسب وصفك."}
              </p>
            </div>

            <div className="flex flex-col gap-4">
              {(activeTab === 'enhance' || activeTab === 'manipulate') && (
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {uploadedImages.map((img, idx) => (
                      <motion.div 
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        key={idx} 
                        className="relative aspect-square rounded-xl overflow-hidden border border-white/10 group"
                      >
                        <img src={img} alt="Uploaded" className="w-full h-full object-cover" />
                        <button 
                          onClick={() => removeImage(idx)}
                          className="absolute top-2 left-2 p-1 bg-black/60 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </motion.div>
                    ))}
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="aspect-square rounded-xl border-2 border-dashed border-white/10 bg-white/5 flex flex-col items-center justify-center gap-2 hover:bg-white/10 hover:border-white/20 transition-all"
                    >
                      <Plus className="w-6 h-6 text-white/40" />
                      <span className="text-xs text-white/40">إضافة صورة</span>
                    </button>
                  </div>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleImageUpload} 
                    className="hidden" 
                    accept="image/*"
                    multiple={activeTab === 'manipulate'}
                  />
                </div>
              )}

              <div className="relative">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={
                    activeTab === 'enhance' 
                      ? "اختياري: أضف تعليمات إضافية للتحسين..." 
                      : activeTab === 'manipulate'
                      ? "صف كيف تريد دمج أو تعديل الصور المرفوعة..."
                      : "صف ما يدور في مخيلتك..."
                  }
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 pr-12 min-h-[120px] focus:outline-none focus:border-brand-primary/50 transition-all resize-none"
                />
                <div className="absolute top-4 right-4 text-white/20">
                  <MessageSquare className="w-6 h-6" />
                </div>
              </div>

              <button
                onClick={handleAction}
                disabled={loading || (!prompt && activeTab === 'generate')}
                className="brutal-btn w-full flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>جاري المعالجة...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>بدء السحر</span>
                  </>
                )}
              </button>
            </div>
          </section>

          {/* Result Section with Scroll Animation */}
          <div ref={resultRef} className="min-h-[200px]">
            <AnimatePresence mode="wait">
              {(resultImage || loading) && (
                <motion.section
                  style={{ scale, opacity, y }}
                  className="flex-1 flex flex-col gap-6"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold flex items-center gap-2">
                      <ImageIcon className="w-5 h-5 text-brand-primary" />
                      النتيجة
                    </h3>
                    {resultImage && (
                      <div className="flex gap-2">
                        <button 
                          onClick={downloadResult}
                          className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all"
                          title="تحميل"
                        >
                          <Download className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => { setResultImage(null); }}
                          className="p-2 bg-white/5 hover:bg-red-500/20 border border-white/10 hover:border-red-500/30 rounded-lg transition-all text-white/60 hover:text-red-400"
                          title="حذف"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="glass-panel flex-1 min-h-[400px] flex items-center justify-center overflow-hidden relative group">
                    {loading ? (
                      <div className="flex flex-col items-center gap-4">
                        <div className="relative">
                          <div className="w-20 h-20 border-4 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin" />
                          <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-brand-primary animate-pulse" />
                        </div>
                        <p className="text-white/40 animate-pulse font-mono text-sm">GENERATING_MAGIC...</p>
                      </div>
                    ) : resultImage ? (
                      <img 
                        src={resultImage} 
                        alt="AI Result" 
                        className="max-w-full max-h-[600px] object-contain shadow-2xl"
                      />
                    ) : null}
                    
                    {resultImage && (
                      <div className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-all">
                        <div className="bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 flex items-center gap-2">
                          <div className="w-2 h-2 bg-brand-primary rounded-full animate-pulse" />
                          <span className="text-[10px] font-bold tracking-widest uppercase">AI_GENERATED</span>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.section>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Footer Info */}
        <footer className="p-6 border-t border-white/5 flex items-center justify-between text-[10px] text-white/20 uppercase tracking-[0.2em] font-mono">
          <div className="flex gap-6">
            <span>v2.5_FLASH_ENGINE</span>
            <span>FREE_TIER_ONLY</span>
          </div>
          <div className="flex items-center gap-2">
            <Info className="w-3 h-3" />
            <span>مدعوم بواسطة GOOGLE GEMINI</span>
          </div>
        </footer>
      </main>
    </div>
  );
}
