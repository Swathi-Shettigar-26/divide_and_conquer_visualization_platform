/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, Pause, SkipBack, SkipForward, RefreshCcw, 
  Settings2, Activity, Layers, Code2, Info, ChevronRight, 
  BarChart3, Binary, GitFork, ArrowDownToLine, Zap, Maximize, Minimize,
  Volume2, VolumeX, ShoppingCart, Database, Users, Upload
} from 'lucide-react';
import { playNote, audioCtx } from './utils/audio';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { AlgorithmType, VizStep, TreeData, SortableItem } from './types';
import { getMergeSortSteps } from './algorithms/mergeSort';
import { getQuickSortSteps } from './algorithms/quickSort';
import { getBinarySearchSteps } from './algorithms/binarySearch';
import { getBubbleSortSteps } from './algorithms/bubbleSort';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Default values
const DEFAULT_ARRAY = [38, 27, 43, 3, 9, 82, 10];

export default function App() {
  const [algorithm, setAlgorithm] = useState<AlgorithmType>('merge-sort');
  const [array, setArray] = useState<SortableItem[]>(DEFAULT_ARRAY);
  const [target, setTarget] = useState<SortableItem>(10);
  const [steps, setSteps] = useState<VizStep[]>([]);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [showConfig, setShowConfig] = useState(false);
  const [isPresentationMode, setIsPresentationMode] = useState(false);
  const [isAudioEnabled, setIsAudioEnabled] = useState(false);
  type ScenarioType = 'abstract' | 'ecommerce' | 'database' | 'audience';
  const [scenario, setScenario] = useState<ScenarioType>('abstract');
  const [arrayInput, setArrayInput] = useState<string>(DEFAULT_ARRAY.join(', '));
  const [ecommerceMap, setEcommerceMap] = useState<Record<number, string>>({});
  const [databaseMap, setDatabaseMap] = useState<Record<number, string>>({});

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      try {
        let textResult = '';
        if (file.name.endsWith('.json')) {
          const data = JSON.parse(content);
          textResult = data.map((item: any) => {
             const name = item.name || item.item || item.product || 'Item';
             const price = item.price || item.value || item.amount || 0;
             return `${name}: ${price}`;
          }).join(', ');
        } else if (file.name.endsWith('.csv')) {
          const lines = content.split('\n').filter(l => l.trim() !== '');
          const parsed = lines.map(line => {
             const parts = line.split(',');
             if (parts.length >= 2) {
               if (isNaN(Number(parts[1]))) return null; 
               return `${parts[0].trim()}: ${parts[1].trim()}`;
             }
             return line.trim();
          }).filter(Boolean);
          textResult = parsed.join(', ');
        } else {
          textResult = content;
        }

        if (textResult) {
          setArrayInput(textResult);
          
          if (scenario === 'ecommerce') {
            const map: Record<number, string> = {};
            const vals: number[] = [];
            textResult.split(',').forEach(part => {
              const [name, price] = part.split(':').map(s => s.trim());
              if (name && price) {
                const p = Number(price);
                if (!isNaN(p)) {
                  vals.push(p);
                  map[p] = name;
                }
              } else if (name) {
                const p = Number(name);
                if (!isNaN(p)) {
                  vals.push(p);
                  map[p] = 'Item';
                }
              }
            });
            setEcommerceMap(map);
            if (vals.length > 0) setArray(vals);
          } else if (scenario === 'database') {
            const map: Record<number, string> = {};
            const vals: number[] = [];
            textResult.split(',').forEach(part => {
              const parts = part.split(':').map(s => s.trim());
              if (parts.length >= 2) {
                const [val1, val2] = parts;
                const p1 = Number(val1);
                const p2 = Number(val2);
                if (!isNaN(p2)) {
                  vals.push(p2);
                  map[p2] = val1;
                } else if (!isNaN(p1)) {
                  vals.push(p1);
                  map[p1] = val2;
                }
              } else if (parts[0]) {
                const p = Number(parts[0]);
                if (!isNaN(p)) {
                  vals.push(p);
                  map[p] = 'Record';
                }
              }
            });
            vals.sort((a, b) => a - b);
            setDatabaseMap(map);
            if (vals.length > 0) {
              setArray(vals);
              setTarget(vals[Math.floor(vals.length / 2)]);
            }
          } else {
            const parts = textResult.split(',').map(v => v.trim()).filter(v => v !== '');
            const vals = parts.map(v => {
              const num = Number(v);
              return isNaN(num) ? v : num;
            });
            if (vals.length > 0) setArray(vals);
          }
        }
      } catch (err) {
        console.error("Failed to parse file", err);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  useEffect(() => {
    if (!isAudioEnabled) return;
    if (steps.length > 0 && currentStepIdx >= 0 && currentStepIdx < steps.length) {
      const step = steps[currentStepIdx];
      if (step && step.highlights && step.highlights.length > 0) {
        const maxVal = Math.max(...array.map(v => typeof v === 'number' ? v : (typeof v === 'string' && v.length > 0 ? v.charCodeAt(0) : 0)), 1);
        step.highlights.forEach((idx, i) => {
          setTimeout(() => {
            playNote(step.array[idx], maxVal);
          }, i * 30);
        });
      }
    }
  }, [currentStepIdx, isAudioEnabled, steps, array]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key.toLowerCase() === 'f') setIsPresentationMode(prev => !prev);
      if (e.key === 'Escape') setIsPresentationMode(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const generateSteps = useCallback(() => {
    let newSteps: VizStep[] = [];
    if (algorithm === 'merge-sort') {
      newSteps = getMergeSortSteps(array);
    } else if (algorithm === 'quick-sort') {
      newSteps = getQuickSortSteps(array);
    } else if (algorithm === 'binary-search') {
      // Binary search needs sorted array
      const sorted = [...array].sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
      newSteps = getBinarySearchSteps(sorted, target);
    } else if (algorithm === 'bubble-sort') {
      newSteps = getBubbleSortSteps(array);
    }
    setSteps(newSteps);
    setCurrentStepIdx(0);
    setIsPlaying(false);
  }, [algorithm, array, target]);

  useEffect(() => {
    generateSteps();
  }, [generateSteps]);

  useEffect(() => {
    if (isPlaying && currentStepIdx < steps.length - 1) {
      timerRef.current = setTimeout(() => {
        setCurrentStepIdx(prev => prev + 1);
      }, 1000 / speed);
    } else if (currentStepIdx >= steps.length - 1) {
      setIsPlaying(false);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPlaying, currentStepIdx, steps.length, speed]);

  const handleReset = () => {
    setCurrentStepIdx(0);
    setIsPlaying(false);
  };

  const currentStep = steps[currentStepIdx] || null;

  return (
    <div className="min-h-screen font-sans selection:bg-fuchsia-500/30 selection:text-fuchsia-200 relative bg-[#090514] text-slate-100">
      {/* CREATIVE ANIMATED BACKGROUND */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        {/* Animated glowing orbs - Softer visibility */}
        <div className="absolute top-0 -left-20 w-[600px] h-[600px] bg-fuchsia-600 rounded-full mix-blend-screen filter blur-[130px] opacity-30 animate-blob" />
        <div className="absolute top-[20%] -right-20 w-[500px] h-[500px] bg-cyan-500 rounded-full mix-blend-screen filter blur-[130px] opacity-30 animate-blob animation-delay-2000" />
        <div className="absolute -bottom-32 left-[30%] w-[800px] h-[800px] bg-indigo-600 rounded-full mix-blend-screen filter blur-[140px] opacity-30 animate-blob animation-delay-4000" />
        
        {/* Actively Scrolling Neon Grid - Softened */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#f0abfc15_1px,transparent_1px),linear-gradient(to_bottom,#f0abfc15_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_50%,#000_20%,transparent_100%)] animate-grid-pan" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
      {/* HEADER / NAVIGATION */}
      <AnimatePresence>
        {!isPresentationMode && (
          <motion.header 
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            className="border-b border-white/10 bg-white/5 backdrop-blur-xl sticky top-0 z-30 px-8 py-5 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[0_4px_30px_rgba(0,0,0,0.1)]"
          >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white rounded-xl shadow-lg shadow-fuchsia-500/25">
            <GitFork size={26} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight uppercase text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 via-pink-400 to-orange-400">AlgoVision</h1>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 uppercase tracking-widest font-bold border border-emerald-500/30">
                Divide & Conquer EXPO EDITION
              </span>
            </div>
          </div>
        </div>

        <nav className="flex flex-wrap justify-center items-center gap-2 bg-white/5 p-1.5 border border-white/10 rounded-2xl backdrop-blur-md shadow-inner">
          {(['merge-sort', 'quick-sort', 'bubble-sort', 'binary-search'] as AlgorithmType[]).map((type) => (
            <button
              key={type}
              onClick={() => setAlgorithm(type)}
              className={cn(
                "px-5 py-2 text-xs font-bold font-mono transition-all uppercase rounded-xl",
                algorithm === type 
                  ? "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-fuchsia-500/20" 
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              )}
            >
              {type.replace('-', ' ')}
            </button>
          ))}
        </nav>

        <div className="flex flex-wrap justify-center items-center gap-4">
          <button 
            onClick={() => {
              setIsAudioEnabled(!isAudioEnabled);
              if (!isAudioEnabled && audioCtx && audioCtx.state === 'suspended') {
                audioCtx.resume();
              }
            }}
            title={isAudioEnabled ? "Mute audio" : "Enable audio"}
            className={cn(
              "flex items-center justify-center w-10 h-10 rounded-xl transition-all border shadow-[0_0_15px_rgba(255,255,255,0.05)]",
              isAudioEnabled ? "bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/50" : "bg-white/5 border-white/10 text-white hover:bg-white/10 hover:border-white/20"
            )}
          >
            {isAudioEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button 
            onClick={() => setIsPresentationMode(true)}
            title="Press 'F' to toggle presentation mode"
            className="flex items-center gap-2 px-5 py-2.5 bg-white/5 border border-white/10 text-xs font-bold font-mono text-white hover:bg-white/10 hover:border-white/20 transition-all rounded-xl shadow-[0_0_15px_rgba(255,255,255,0.05)] group"
          >
            <Maximize size={16} className="group-hover:scale-110 transition-transform" />
            PRESENT
          </button>
          <button 
            onClick={() => setShowConfig(!showConfig)}
            className="flex items-center gap-2 px-5 py-2.5 bg-white/5 border border-white/10 text-xs font-bold font-mono text-white hover:bg-white/10 hover:border-white/20 transition-all rounded-xl shadow-[0_0_15px_rgba(255,255,255,0.05)]"
          >
            <Settings2 size={16} />
            CONFIG
          </button>
        </div>
      </motion.header>
        )}
      </AnimatePresence>

      <main className={cn(
        "grid transition-all duration-300 w-full",
        isPresentationMode ? "grid-cols-1 h-screen overflow-hidden" : "grid-cols-1 lg:grid-cols-[1fr_360px] min-h-[calc(100vh-88px)] lg:h-[calc(100vh-88px)] lg:overflow-hidden"
      )}>
        {/* VIEWPORT */}
        <div className="relative border-r border-white/10 p-4 lg:p-8 flex flex-col bg-transparent overflow-hidden lg:overflow-y-auto">
          <div className="flex-1 overflow-y-auto flex flex-col xl:flex-row gap-8 pb-6 pr-2">
            {/* ARRAY VIEW */}
            <section className="flex-1 flex flex-col min-w-0">
            <div className="flex items-center justify-between mb-8">
              <h2 className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                {scenario === 'ecommerce' ? <ShoppingCart size={16} className="text-orange-400" /> :
                 scenario === 'database' ? <Database size={16} className="text-emerald-400" /> :
                 scenario === 'audience' ? <Users size={16} className="text-blue-400" /> :
                 <BarChart3 size={16} className="text-pink-400" />}
                {scenario === 'ecommerce' ? 'Sorting Inventory by Price' :
                 scenario === 'database' ? 'Querying Employee Records by ID' :
                 scenario === 'audience' ? 'Live Audience Search' :
                 'Abstract Numbers Visualization'}
              </h2>
              <div className="px-3 py-1 bg-white/5 rounded-md border border-white/10 text-[10px] font-mono font-bold text-fuchsia-300 shadow-inner">
                LENGTH: {currentStepIdx === 0 ? array.length : (currentStep?.array.length || 0)}
              </div>
            </div>

            <div className="w-full h-full flex-1 border border-white/10 bg-black/20 backdrop-blur-3xl rounded-3xl relative overflow-y-auto flex flex-col items-center justify-center p-6 shadow-2xl ring-1 ring-white/5">
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
              <div className="relative z-10 w-full flex flex-wrap justify-center items-end gap-3 min-h-[200px]">
                <AnimatePresence mode="popLayout">
                {currentStep?.array.map((val, idx) => {
                  const isHighlighted = currentStep?.highlights.includes(idx);
                  const isPivot = currentStep?.pivotIndex === idx;
                  const isPointer = idx === currentStep?.leftPointer || 
                                    idx === currentStep?.rightPointer || 
                                    idx === currentStep?.midPointer || 
                                    idx === currentStep?.pivotIndex;
                  
                  const maxVal = Math.max(...array.map(v => typeof v === 'number' ? v : (typeof v === 'string' && v.length > 0 ? v.charCodeAt(0) : 0)), 1);
                  const valAsNum = typeof val === 'number' ? val : (typeof val === 'string' && val.length > 0 ? val.charCodeAt(0) : 0);
                  const hue = Math.max(0, Math.min(280, (valAsNum / maxVal) * 280));
                  
                  return (
                    <motion.div
                      key={`${idx}-${val}`}
                      layout
                      initial={{ opacity: 0, scale: 0.8, y: 30 }}
                      animate={{ 
                        opacity: 1, 
                        scale: isPivot || isPointer ? 1.05 : 1,
                        y: 0,
                      }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      transition={{ 
                        type: "spring", 
                        stiffness: 300, 
                        damping: 25,
                        layout: { duration: 0.4 }
                      }}
                      className={cn(
                        "min-w-[3.5rem] px-1 flex flex-col items-center justify-end gap-2 group relative",
                        isHighlighted && "z-10"
                      )}
                    >
                      <motion.div 
                        className={cn(
                          "w-full flex items-center justify-center font-mono font-bold py-2 rounded-t-xl transition-all duration-300 border-t border-l border-r backdrop-blur-md",
                          isHighlighted || isPivot ? "text-white" : "text-white/90"
                        )}
                        style={{ 
                          height: `${50 + (valAsNum / maxVal) * 120}px`,
                          background: isHighlighted ? "linear-gradient(to top, #f97316, #ec4899)" : 
                                      isPivot ? "linear-gradient(to top, #059669, #2dd4bf)" : 
                                      `linear-gradient(to top, hsla(${hue}, 80%, 30%, 0.9), hsla(${hue}, 100%, 65%, 1))`,
                          boxShadow: isHighlighted ? "0 0 25px rgba(236,72,153,0.8)" : 
                                     isPivot ? "0 0 20px rgba(16,185,129,0.8)" : 
                                     `0 0 15px hsla(${hue}, 100%, 60%, 0.4)`,
                          borderColor: isHighlighted ? "#fbcfe8" : 
                                       isPivot ? "#6ee7b7" : 
                                       `hsla(${hue}, 100%, 75%, 0.4)`
                        }}
                        animate={isHighlighted ? {
                          scale: [1, 1.05, 1],
                        } : {}}
                        transition={isHighlighted ? {
                          repeat: Infinity,
                          duration: 1.5
                        } : {}}
                      >
                        <div className="truncate text-xs px-1 flex flex-col items-center justify-center w-full">
                          {scenario === 'ecommerce' ? (
                            <>
                              <span className="text-[9px] font-sans opacity-70 truncate leading-none mb-0.5">{ecommerceMap[val as number] || 'Item'}</span>
                              <span className="font-bold leading-none">${val}</span>
                            </>
                          ) : 
                           scenario === 'database' ? (
                            <>
                              <span className="text-[9px] font-sans opacity-70 truncate leading-none mb-0.5">{databaseMap[val as number] || 'Record'}</span>
                              <span className="font-bold leading-none">ID:{val}</span>
                            </>
                           ) : 
                           scenario === 'audience' ? val :
                           val}
                        </div>
                      </motion.div>
                      <span className="text-[10px] font-mono text-purple-300/70 group-hover:text-pink-400 transition-colors">idx:{idx}</span>
                      
                      {isPointer && (
                        <motion.div 
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className={cn(
                            "absolute -top-10 text-[10px] font-mono font-bold px-2 py-1 uppercase whitespace-nowrap z-10 rounded-md shadow-xl border backdrop-blur-md",
                            isPivot ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50" : "bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/50"
                          )}
                        >
                          {idx === currentStep?.leftPointer && 'LOW'}
                          {idx === currentStep?.rightPointer && 'HIGH'}
                          {idx === currentStep?.midPointer && 'MID'}
                          {idx === currentStep?.pivotIndex && 'PIVOT'}
                        </motion.div>
                      )}
                      
                      {isPointer && (
                        <motion.div 
                          initial={{ height: 0 }}
                          animate={{ height: 'calc(100% + 16px)' }}
                          className={cn(
                            "absolute bottom-0 w-[2px] opacity-40 -z-10",
                            isPivot ? "bg-emerald-500" : "bg-fuchsia-500"
                          )}
                        />
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
              </div>
            </div>
          </section>

          {/* RECURSION TREE VIEW */}
          <section className="flex-1 flex flex-col min-h-[450px] min-w-0">
             <div className="flex items-center justify-between mb-8">
                <h2 className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                  <GitFork size={16} className="text-indigo-400" />
                  Call Stack Tree
                </h2>
                <div className="flex gap-4 bg-white/5 border border-white/10 rounded-md px-4 py-1.5 shadow-inner">
                  <div className="text-[10px] font-mono font-bold text-slate-400">DEPTH: <span className="text-white">{currentStep?.depth || 0}</span></div>
                  <div className="w-[1px] bg-white/20"></div>
                  <div className="text-[10px] font-mono font-bold text-slate-400">SIZE: <span className="text-white">{currentStep?.subproblemSize || 0}</span></div>
                </div>
              </div>
              
              <div className="w-full h-full flex-1 border border-white/10 bg-black/20 backdrop-blur-3xl rounded-3xl relative overflow-hidden flex shadow-2xl ring-1 ring-white/5">
                {/* Subtle background grid */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
                
                <div className="w-full h-full overflow-auto relative z-10 p-6">
                  <div className="w-max min-w-full min-h-max pb-10 pr-10 flex flex-col items-center">
                    {currentStep && (
                      <TreeView data={currentStep.tree} />
                    )}
                  </div>
                </div>
              </div>
          </section>
          </div>

          {/* CONTROLS OVERLAY (FLOATING AT BOTTOM) */}
          <div className="shrink-0 w-full bg-[#0f111a]/80 backdrop-blur-2xl border border-white/10 text-white px-4 lg:px-8 py-4 lg:py-5 flex flex-wrap lg:flex-nowrap items-center justify-center gap-4 lg:gap-8 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] rounded-3xl z-30 mt-4 ring-1 ring-white/5">
            <div className="flex items-center justify-center gap-3 w-full lg:w-auto">
              <button 
                onClick={handleReset}
                className="p-3 bg-white/5 hover:bg-white/10 border border-transparent hover:border-white/10 rounded-xl transition-all disabled:opacity-20"
                disabled={currentStepIdx === 0}
              >
                <RefreshCcw size={18} />
              </button>
              <button 
                onClick={() => setCurrentStepIdx(prev => Math.max(0, prev - 1))}
                className="p-3 bg-white/5 hover:bg-white/10 border border-transparent hover:border-white/10 rounded-xl transition-all disabled:opacity-20"
                disabled={currentStepIdx === 0}
              >
                <SkipBack size={18} />
              </button>
              
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className="w-14 h-14 flex items-center justify-center bg-gradient-to-br from-fuchsia-500 to-orange-400 text-white hover:scale-110 active:scale-95 transition-all rounded-2xl shadow-[0_0_25px_rgba(236,72,153,0.4)] hover:shadow-[0_0_35px_rgba(236,72,153,0.6)] border border-pink-300"
              >
                {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
              </button>

              <button 
                onClick={() => setCurrentStepIdx(prev => Math.min(steps.length - 1, prev + 1))}
                className="p-3 bg-white/5 hover:bg-white/10 border border-transparent hover:border-white/10 rounded-xl transition-all disabled:opacity-20"
                disabled={currentStepIdx === steps.length - 1}
              >
                <SkipForward size={18} />
              </button>
            </div>

            <div className="hidden lg:block h-10 w-[1px] bg-white/10" />

            <div className="flex flex-col gap-1.5 w-full lg:w-32">
              <label className="text-[10px] font-mono uppercase text-slate-400 font-bold tracking-widest flex justify-between">
                <span>Speed</span>
                <span className="text-fuchsia-400">{speed}x</span>
              </label>
              <input 
                type="range"
                min="0.5"
                max="3.5"
                step="0.5"
                value={speed}
                onChange={(e) => setSpeed(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-fuchsia-400 focus:outline-none"
              />
            </div>

            <div className="hidden lg:block h-10 w-[1px] bg-white/10" />

            <div className="flex flex-col gap-2 min-w-[200px] w-full lg:w-auto lg:flex-1">
              <div className="flex justify-between text-[10px] font-mono font-bold tracking-widest text-slate-400">
                <span>TIMELINE</span>
                <span className="text-orange-400">{Math.round(((currentStepIdx + 1) / (steps.length || 1)) * 100)}%</span>
              </div>
              <div className="relative w-full flex items-center h-4 group">
                <input 
                  type="range"
                  min="0"
                  max={Math.max(0, steps.length - 1)}
                  value={currentStepIdx}
                  onChange={(e) => {
                    setCurrentStepIdx(parseInt(e.target.value, 10));
                    setIsPlaying(false);
                  }}
                  className="absolute z-10 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden shadow-inner border border-white/5 relative">
                  <div 
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-orange-400 transition-all duration-150" 
                    style={{ width: `${((currentStepIdx) / Math.max(1, steps.length - 1)) * 100}%` }}
                  />
                </div>
                <div 
                  className="absolute w-3 h-3 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)] border-2 border-orange-400 pointer-events-none transition-all duration-150 group-hover:scale-125 z-0"
                  style={{ left: `calc(${((currentStepIdx) / Math.max(1, steps.length - 1)) * 100}% - 6px)` }}
                />
              </div>
              <div className="text-[9px] font-mono text-slate-500 text-right font-bold">
                STEP {currentStepIdx + 1} / {steps.length || 1}
              </div>
            </div>

            {isPresentationMode && (
              <>
                <div className="hidden lg:block h-10 w-[1px] bg-white/10" />
                <button 
                  onClick={() => setIsPresentationMode(false)}
                  title="Exit presentation mode"
                  className="flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 text-xs font-bold font-mono text-white hover:bg-white/10 hover:border-white/20 transition-all rounded-xl shadow-[0_0_15px_rgba(255,255,255,0.05)] group whitespace-nowrap"
                >
                  <Minimize size={16} className="group-hover:scale-110 transition-transform" />
                  EXIT
                </button>
              </>
            )}
          </div>
        </div>

        {/* SIDEBAR - ANALYSIS/INFO */}
        <AnimatePresence>
        {!isPresentationMode && (
          <motion.aside 
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            className="bg-black/20 backdrop-blur-2xl border-l border-white/10 overflow-y-auto"
          >
          {/* STEP INFO */}
          <div className="p-8 border-b border-white/10">
            <h3 className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider mb-6 text-slate-400">
              <Info size={16} className="text-blue-400" />
              Analysis
            </h3>
            <div className="p-6 bg-white/5 border border-white/10 rounded-2xl text-slate-200 font-mono text-sm min-h-[160px] flex flex-col justify-between overflow-hidden shadow-xl ring-1 ring-white/5 backdrop-blur-md">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStepIdx}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="flex items-center gap-2 mb-4">
                    <span className={cn(
                      "px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md border",
                      currentStep?.phase === 'divide' ? "bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/30" :
                      currentStep?.phase === 'conquer' ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" :
                      currentStep?.phase === 'combine' ? "bg-orange-500/20 text-orange-300 border-orange-500/30" :
                      currentStep?.phase === 'iterative' ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/30" :
                      "bg-violet-500/20 text-violet-300 border-violet-500/30"
                    )}>
                      {currentStep?.phase}
                    </span>
                    <span className="text-[10px] text-pink-400 ml-auto font-bold uppercase tracking-widest">[{currentStep?.description}]</span>
                  </div>
                  <p className="leading-relaxed text-[13px] text-slate-300 font-medium">{currentStep?.message}</p>
                </motion.div>
              </AnimatePresence>
              <ChevronRight className="self-end text-white/20 mt-4" size={18} />
            </div>
          </div>

          {/* COMPLEXITY METER */}
          <div className="p-8 border-b border-white/10 space-y-6">
            <div>
              <h3 className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider mb-6 text-slate-400">
                <Zap size={16} className="text-amber-400" />
                Complexity Metrics
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-white/5 to-transparent rounded-xl border border-white/10 shadow-inner">
                  <span className="text-xs font-mono text-slate-400 uppercase font-bold tracking-widest">Ops count</span>
                  <span className="text-2xl font-sans font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">{currentStep?.operations || 0}</span>
                </div>
                <div className="px-2 space-y-4 pt-2">
                  <div className="flex items-center justify-between group">
                    <span className="text-[11px] font-mono text-slate-500 uppercase font-bold tracking-widest">Best Time</span>
                    <span className="text-[13px] font-mono font-black text-slate-300 group-hover:text-emerald-400 transition-colors">
                      {algorithm === 'merge-sort' ? `O(${array.length} log ${array.length})` : 
                       algorithm === 'quick-sort' ? `O(${array.length} log ${array.length})` : 
                       algorithm === 'bubble-sort' ? `O(${array.length})` : 
                       `O(1)`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between group">
                    <span className="text-[11px] font-mono text-slate-500 uppercase font-bold tracking-widest">Worst Time</span>
                    <span className="text-[13px] font-mono font-black text-slate-300 group-hover:text-red-400 transition-colors">
                      {algorithm === 'merge-sort' ? `O(${array.length} log ${array.length})` : 
                       algorithm === 'quick-sort' ? `O(${array.length}²)` : 
                       algorithm === 'bubble-sort' ? `O(${array.length}²)` : 
                       `O(log ${array.length})`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between group">
                    <span className="text-[11px] font-mono text-slate-500 uppercase font-bold tracking-widest">Space</span>
                    <span className="text-[13px] font-mono font-black text-slate-300 group-hover:text-amber-400 transition-colors">
                      {algorithm === 'merge-sort' ? `O(${array.length})` : 
                       algorithm === 'quick-sort' ? `O(log ${array.length})` : 
                       algorithm === 'bubble-sort' ? 'O(1)' : 
                       'O(1)'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CODE SNIPPET */}
          <div className="p-8">
            <h3 className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider mb-6 text-slate-400">
              <Code2 size={16} className="text-rose-400" />
              Logic Pattern
            </h3>
            <div className="bg-[#09090b] p-5 rounded-2xl shadow-2xl border border-white/10 ring-1 ring-white/5">
              <pre className="text-[11px] font-mono leading-relaxed overflow-x-auto whitespace-pre text-slate-300">
{algorithm === 'merge-sort' ? 
`<span className="text-indigo-400 font-bold">void</span> <span className="text-cyan-300">mergeSort</span>(int arr[], int l, int r) {
  <span className="text-pink-400 font-bold">if</span> (l < r) {
    <span className="text-indigo-400 font-bold">int</span> m = l + (r - l) / 2;
    <span className="text-slate-500 italic">// Divide</span>
    mergeSort(arr, l, m);
    mergeSort(arr, m + 1, r);
    <span className="text-slate-500 italic">// Combine</span>
    merge(arr, l, m, r);
  }
}` : algorithm === 'quick-sort' ?
`<span className="text-indigo-400 font-bold">void</span> <span className="text-cyan-300">quickSort</span>(int arr[], int low, int high) {
  <span className="text-pink-400 font-bold">if</span> (low < high) {
    <span className="text-slate-500 italic">// Divide (Partition)</span>
    <span className="text-indigo-400 font-bold">int</span> pi = partition(arr, low, high);
    <span className="text-slate-500 italic">// Conquer</span>
    quickSort(arr, low, pi - 1);
    quickSort(arr, pi + 1, high);
  }
}` : algorithm === 'bubble-sort' ?
`<span className="text-indigo-400 font-bold">void</span> <span className="text-cyan-300">bubbleSort</span>(int arr[], int n) {
  <span className="text-pink-400 font-bold">for</span> (<span className="text-indigo-400 font-bold">int</span> i = 0; i < n - 1; i++)
    <span className="text-pink-400 font-bold">for</span> (<span className="text-indigo-400 font-bold">int</span> j = 0; j < n - i - 1; j++)
      <span className="text-pink-400 font-bold">if</span> (arr[j] > arr[j + 1])
        swap(&arr[j], &arr[j + 1]);
}` : 
`<span className="text-indigo-400 font-bold">int</span> <span className="text-cyan-300">binarySearch</span>(int arr[], int l, int r, int x) {
  <span className="text-pink-400 font-bold">if</span> (r >= l) {
    <span className="text-indigo-400 font-bold">int</span> mid = l + (r - l) / 2;
    <span className="text-slate-500 italic">// Divide & Conquer</span>
    <span className="text-pink-400 font-bold">if</span> (arr[mid] == x) <span className="text-pink-400 font-bold">return</span> mid;
    <span className="text-pink-400 font-bold">if</span> (arr[mid] > x) 
      <span className="text-pink-400 font-bold">return</span> binarySearch(arr, l, mid - 1, x);
    <span className="text-pink-400 font-bold">return</span> binarySearch(arr, mid + 1, r, x);
  }
  <span className="text-pink-400 font-bold">return</span> -1;
}`}
              </pre>
            </div>
          </div>
        </motion.aside>
        )}
        </AnimatePresence>
      </main>

      {/* CONFIG MODAL */}
      <AnimatePresence>
        {showConfig && (
          <>
            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setShowConfig(false)}
               className="fixed inset-0 bg-[#020617]/60 z-40 backdrop-blur-md"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 w-full max-w-md h-full bg-[#0a0a0f]/95 backdrop-blur-3xl z-50 border-l border-white/10 shadow-2xl p-10 flex flex-col"
            >
              <div className="flex justify-between items-center mb-12">
                <div>
                  <h2 className="text-3xl font-black tracking-tight uppercase text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">Settings</h2>
                  <p className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest mt-1 font-bold">Configure Visualization Parameters</p>
                </div>
                <button onClick={() => setShowConfig(false)} className="p-3 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 rounded-xl transition-all">
                   <ChevronRight size={20} className="text-white" />
                </button>
              </div>

              <div className="space-y-10 flex-1 overflow-y-auto pr-4">
                <div className="space-y-4">
                  <label className="text-[11px] font-mono font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                    <Layers size={14} className="text-pink-400"/>
                    Real-World Scenarios
                  </label>
                  <div className="flex flex-col gap-2">
                    <button 
                      onClick={() => {
                        setScenario('abstract');
                        const newArr = [38, 27, 43, 3, 9, 82, 10];
                        setArray(newArr);
                        setArrayInput(newArr.join(', '));
                      }}
                      className={cn("px-4 py-3 text-[11px] font-black uppercase tracking-wider rounded-xl border transition-all text-left flex items-center gap-3 shadow-sm", scenario === 'abstract' ? "bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/50" : "bg-white/5 text-slate-300 border-white/10 hover:bg-white/10")}
                    >
                      <BarChart3 size={16} />
                      <div>
                        <div>Abstract Numbers</div>
                        <div className="text-[9px] text-slate-400 font-medium normal-case mt-0.5">Default educational mode</div>
                      </div>
                    </button>
                    <button 
                      onClick={() => {
                        setScenario('ecommerce');
                        setAlgorithm('merge-sort');
                        const defaultMap: Record<number, string> = {
                          1299: 'Laptop', 49: 'Mouse', 899: 'Phone', 15: 'Cable', 250: 'AirPods', 45: 'Charger', 199: 'Keyboard'
                        };
                        setEcommerceMap(defaultMap);
                        const newArr = [1299, 49, 899, 15, 250, 45, 199];
                        setArray(newArr);
                        setArrayInput('Laptop: 1299, Mouse: 49, Phone: 899, Cable: 15, AirPods: 250, Charger: 45, Keyboard: 199');
                      }}
                      className={cn("px-4 py-3 text-[11px] font-black uppercase tracking-wider rounded-xl border transition-all text-left flex items-center gap-3 shadow-sm", scenario === 'ecommerce' ? "bg-orange-500/20 text-orange-300 border-orange-500/50" : "bg-white/5 text-slate-300 border-white/10 hover:bg-white/10")}
                    >
                      <ShoppingCart size={16} />
                      <div>
                        <div>E-Commerce (Price Sorting)</div>
                        <div className="text-[9px] text-slate-400 font-medium normal-case mt-0.5">Simulate sorting a product catalog</div>
                      </div>
                    </button>
                    <button 
                      onClick={() => {
                        setScenario('database');
                        setAlgorithm('binary-search');
                        const defaultMap: Record<number, string> = {
                          1001: 'Alice (HR)', 1014: 'Bob (Eng)', 1025: 'Charlie (Design)', 1033: 'Diana (Sales)', 1045: 'Evan (Dev)', 1056: 'Fiona (QA)', 1089: 'George (PM)', 1099: 'Hannah (CEO)'
                        };
                        setDatabaseMap(defaultMap);
                        const newArr = [1001, 1014, 1025, 1033, 1045, 1056, 1089, 1099];
                        setArray(newArr);
                        setArrayInput('Alice (HR): 1001, Bob (Eng): 1014, Charlie (Design): 1025, Diana (Sales): 1033, Evan (Dev): 1045, Fiona (QA): 1056, George (PM): 1089, Hannah (CEO): 1099');
                        setTarget(1045);
                      }}
                      className={cn("px-4 py-3 text-[11px] font-black uppercase tracking-wider rounded-xl border transition-all text-left flex items-center gap-3 shadow-sm", scenario === 'database' ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50" : "bg-white/5 text-slate-300 border-white/10 hover:bg-white/10")}
                    >
                      <Database size={16} />
                      <div>
                        <div>Database Query (Binary Search)</div>
                        <div className="text-[9px] text-slate-400 font-medium normal-case mt-0.5">Find an Employee by ID in milliseconds</div>
                      </div>
                    </button>
                    <button 
                      onClick={() => {
                        setScenario('audience');
                        setAlgorithm('binary-search');
                        const newArr = ['Alice', 'Bob', 'Charlie', 'Dave', 'Eve', 'Frank'];
                        setArray(newArr);
                        setArrayInput(newArr.join(', '));
                        setTarget('Charlie');
                      }}
                      className={cn("px-4 py-3 text-[11px] font-black uppercase tracking-wider rounded-xl border transition-all text-left flex items-center gap-3 shadow-sm", scenario === 'audience' ? "bg-blue-500/20 text-blue-300 border-blue-500/50" : "bg-white/5 text-slate-300 border-white/10 hover:bg-white/10")}
                    >
                      <Users size={16} />
                      <div>
                        <div>Live Audience Interaction</div>
                        <div className="text-[9px] text-slate-400 font-medium normal-case mt-0.5">Type names or words to search and sort live</div>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-mono font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                      <Activity size={14} className="text-indigo-400"/>
                      Input Dataset
                    </label>
                    {['ecommerce', 'database'].includes(scenario) && (
                      <>
                        <input 
                          type="file" 
                          id="dataset-upload"
                          onChange={handleFileUpload} 
                          accept=".csv,.json,.txt" 
                          className="hidden" 
                        />
                        <label 
                          htmlFor="dataset-upload"
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[9px] font-black uppercase tracking-wider rounded-lg hover:bg-indigo-500/30 transition-all shadow-sm cursor-pointer"
                        >
                          <Upload size={12} />
                          UPLOAD DATA
                        </label>
                      </>
                    )}
                  </div>
                  <textarea 
                    value={arrayInput}
                    onChange={(e) => {
                      const text = e.target.value;
                      setArrayInput(text);
                      
                      if (scenario === 'ecommerce') {
                        const map: Record<number, string> = {};
                        const vals: number[] = [];
                        text.split(',').forEach(part => {
                          const [name, price] = part.split(':').map(s => s.trim());
                          if (name && price) {
                            const p = Number(price);
                            if (!isNaN(p)) {
                              vals.push(p);
                              map[p] = name;
                            }
                          } else if (name) {
                            const p = Number(name);
                            if (!isNaN(p)) {
                              vals.push(p);
                              map[p] = 'Item';
                            }
                          }
                        });
                        setEcommerceMap(map);
                        if (vals.length > 0) setArray(vals);
                      } else {
                        const parts = text.split(',').map(v => v.trim()).filter(v => v !== '');
                        const vals = parts.map(v => {
                          const num = Number(v);
                          return isNaN(num) ? v : num;
                        });
                        if (vals.length > 0) setArray(vals);
                      }
                    }}
                    className="w-full bg-black/40 border border-white/10 p-5 font-mono text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 rounded-2xl shadow-inner transition-all resize-none"
                    placeholder={scenario === 'ecommerce' ? "e.g., Laptop: 1299, Mouse: 49" : "Enter numbers or words separated by commas"}
                    rows={4}
                  />
                  {scenario === 'abstract' && (
                    <div className="flex flex-wrap gap-2">
                      <button 
                        onClick={() => {
                          const newArr = Array.from({ length: 8 }, () => Math.floor(Math.random() * 100));
                          setArray(newArr);
                          setArrayInput(newArr.join(', '));
                        }}
                        className="px-4 py-2 bg-white/5 text-slate-200 text-[10px] font-black uppercase tracking-wider rounded-xl border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all shadow-sm"
                      >
                        RANDOM
                      </button>
                      <button 
                        onClick={() => {
                          const newArr = Array.from({ length: 8 }, (_, i) => (i + 1) * 12);
                          setArray(newArr);
                          setArrayInput(newArr.join(', '));
                        }}
                        className="px-4 py-2 bg-emerald-500/10 text-emerald-300 border-emerald-500/30 text-[10px] font-black uppercase tracking-wider rounded-xl border hover:bg-emerald-500/20 transition-all shadow-sm"
                      >
                        SORTED
                      </button>
                      <button 
                        onClick={() => {
                          const newArr = Array.from({ length: 8 }, (_, i) => (8 - i) * 12);
                          setArray(newArr);
                          setArrayInput(newArr.join(', '));
                        }}
                        className="px-4 py-2 bg-orange-500/10 text-orange-300 border-orange-500/30 text-[10px] font-black uppercase tracking-wider rounded-xl border hover:bg-orange-500/20 transition-all shadow-sm"
                      >
                        REVERSE
                      </button>
                    </div>
                  )}
                </div>

                {algorithm === 'binary-search' && (
                  <div className="space-y-4">
                    <label className="text-[11px] font-mono font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                      <ArrowDownToLine size={14} className="text-cyan-400" />
                      Target Value
                    </label>
                    <input 
                      type="text"
                      value={target}
                      onChange={(e) => {
                        const val = e.target.value;
                        const num = Number(val);
                        setTarget(isNaN(num) || val === '' ? val : num);
                      }}
                      className="w-full bg-black/40 border border-white/10 p-5 font-mono text-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 rounded-2xl shadow-inner transition-all"
                    />
                  </div>
                )}

                <div className="p-6 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 space-y-3 backdrop-blur-md">
                  <div className="flex items-center gap-2 text-indigo-400">
                    <Layers size={16} />
                    <h4 className="text-[11px] font-mono font-black uppercase tracking-widest">Algorithmic Tip</h4>
                  </div>
                  <p className="text-[13px] text-indigo-200/70 leading-relaxed font-medium">
                    Divide and conquer algorithms excel at breaking O(n²) problems into O(n log n) by recursively partitioning data into smaller subproblems.
                  </p>
                </div>
              </div>

              <div className="pt-8 pb-4 mt-auto">
                 <button 
                  onClick={() => {
                    generateSteps();
                    setShowConfig(false);
                  }}
                  className="w-full bg-gradient-to-r from-indigo-500 to-cyan-500 text-white py-4 rounded-2xl font-black tracking-widest text-sm hover:scale-[1.02] active:scale-95 transition-all shadow-[0_0_30px_rgba(6,182,212,0.3)] border border-cyan-400/50"
                >
                  APPLY CHANGES
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}

function TreeView({ data }: { data: TreeData[] }) {
  if (!data || data.length === 0) return null;

  return (
    <div className="font-mono relative z-10 flex flex-col items-center">
       <ul className="flex flex-col gap-20 items-center">
         {data.map(node => (
           <TreeNode key={node.id} node={node} />
         ))}
       </ul>
    </div>
  );
}

function TreeNode({ node }: { node: TreeData; key?: string }) {
  return (
    <li className="flex flex-col items-center">
      <motion.div
        layout
        initial={{ scale: 0, opacity: 0 }}
        animate={{ 
          scale: 1,
          opacity: 1,
          backgroundColor: node.status === 'active' ? '#d946ef' : 'rgba(139, 92, 246, 0.1)',
          color: node.status === 'active' ? '#FFFFFF' : '#e9d5ff',
          borderColor: node.status === 'active' ? '#f5d0fe' : 'rgba(139, 92, 246, 0.3)',
          borderWidth: 1
        }}
        className={cn(
          "min-w-[100px] p-3 text-center relative z-20 rounded-2xl shadow-xl backdrop-blur-md transition-all duration-300",
          node.status === 'active' ? "shadow-[0_0_20px_rgba(217,70,239,0.5)]" : ""
        )}
      >
        <span className="text-[10px] block text-purple-300/70 font-bold uppercase tracking-widest mb-1">{node.label}</span>
        <div className="text-xs font-black overflow-hidden text-ellipsis whitespace-nowrap text-white">
          {Array.isArray(node.value) ? `[${node.value.join(',')}]` : node.value}
        </div>
        
        {/* Connection points for lines */}
        {node.children && node.children.length > 0 && (
          <motion.div 
            initial={{ height: 0 }}
            animate={{ height: 80 }}
            className="absolute top-full left-1/2 w-[2px] bg-gradient-to-b from-fuchsia-500/50 to-transparent -translate-x-1/2 -z-10" 
          />
        )}
      </motion.div>
      
      {node.children && node.children.length > 0 && (
        <ul className="flex gap-8 mt-20 relative">
          {/* Horizontal connecting line */}
          {node.children.length > 1 && (
            <motion.div 
              initial={{ width: 0, left: '50%', right: '50%' }}
              animate={{ width: '50%', left: '25%', right: '25%' }}
              className="absolute top-0 h-[2px] bg-white/10" 
            />
          )}
          {node.children.map(child => (
            <TreeNode key={child.id} node={child} />
          ))}
        </ul>
      )}
    </li>
  );
}
