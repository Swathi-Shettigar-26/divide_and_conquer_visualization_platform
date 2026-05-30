/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, Pause, SkipBack, SkipForward, RefreshCcw, 
  Settings2, Activity, Layers, Code2, Info, ChevronRight, 
  BarChart3, Binary, GitFork, ArrowDownToLine, Zap 
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { AlgorithmType, VizStep, TreeData } from './types';
import { getMergeSortSteps } from './algorithms/mergeSort';
import { getQuickSortSteps } from './algorithms/quickSort';
import { getBinarySearchSteps } from './algorithms/binarySearch';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Default values
const DEFAULT_ARRAY = [38, 27, 43, 3, 9, 82, 10];
const SPEEDS = {
  slow: 1500,
  medium: 800,
  fast: 300,
  blazing: 100
};

export default function App() {
  const [algorithm, setAlgorithm] = useState<AlgorithmType>('merge-sort');
  const [array, setArray] = useState<number[]>(DEFAULT_ARRAY);
  const [target, setTarget] = useState<number>(10);
  const [steps, setSteps] = useState<VizStep[]>([]);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<keyof typeof SPEEDS>('medium');
  const [showConfig, setShowConfig] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const generateSteps = useCallback(() => {
    let newSteps: VizStep[] = [];
    if (algorithm === 'merge-sort') {
      newSteps = getMergeSortSteps(array);
    } else if (algorithm === 'quick-sort') {
      newSteps = getQuickSortSteps(array);
    } else if (algorithm === 'binary-search') {
      // Binary search needs sorted array
      const sorted = [...array].sort((a, b) => a - b);
      newSteps = getBinarySearchSteps(sorted, target);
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
      }, SPEEDS[speed]);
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
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500/30 selection:text-cyan-200 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#0a0a0f] to-black">
      {/* HEADER / NAVIGATION */}
      <header className="border-b border-white/10 bg-white/5 backdrop-blur-xl sticky top-0 z-30 px-8 py-5 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[0_4px_30px_rgba(0,0,0,0.1)]">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center text-white rounded-xl shadow-lg shadow-cyan-500/25">
            <GitFork size={26} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight uppercase text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">Algorithm Viz</h1>
            <p className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-bold">Divide & Conquer v1.1</p>
          </div>
        </div>

        <nav className="flex items-center gap-2 bg-white/5 p-1.5 border border-white/10 rounded-2xl backdrop-blur-md shadow-inner">
          {(['merge-sort', 'quick-sort', 'binary-search'] as AlgorithmType[]).map((type) => (
            <button
              key={type}
              onClick={() => setAlgorithm(type)}
              className={cn(
                "px-5 py-2 text-xs font-bold font-mono transition-all uppercase rounded-xl",
                algorithm === type 
                  ? "bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-lg shadow-cyan-500/20" 
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              )}
            >
              {type.replace('-', ' ')}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => setShowConfig(!showConfig)}
            className="flex items-center gap-2 px-5 py-2.5 bg-white/5 border border-white/10 text-xs font-bold font-mono text-white hover:bg-white/10 hover:border-white/20 transition-all rounded-xl shadow-[0_0_15px_rgba(255,255,255,0.05)]"
          >
            <Settings2 size={16} />
            CONFIG
          </button>
        </div>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-[1fr_360px] h-[calc(100vh-88px)] overflow-hidden">
        {/* VIEWPORT */}
        <div className="relative overflow-y-auto border-r border-white/10 p-8 flex flex-col gap-12 bg-transparent">
          {/* ARRAY VIEW */}
          <section>
            <div className="flex items-center justify-between mb-8">
              <h2 className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                <BarChart3 size={16} className="text-cyan-400" />
                Visual Sequence
              </h2>
              <div className="px-3 py-1 bg-white/5 rounded-md border border-white/10 text-[10px] font-mono font-bold text-cyan-300 shadow-inner">
                LENGTH: {currentStepIdx === 0 ? array.length : (currentStep?.array.length || 0)}
              </div>
            </div>

            <div className="flex flex-wrap justify-center items-end gap-3 min-h-[200px] pb-4">
              <AnimatePresence mode="popLayout">
                {currentStep?.array.map((val, idx) => {
                  const isHighlighted = currentStep?.highlights.includes(idx);
                  const isPivot = currentStep?.pivotIndex === idx;
                  const isPointer = idx === currentStep?.leftPointer || 
                                    idx === currentStep?.rightPointer || 
                                    idx === currentStep?.midPointer || 
                                    idx === currentStep?.pivotIndex;
                  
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
                        "w-14 flex flex-col items-center justify-end gap-2 group relative",
                        isHighlighted && "z-10"
                      )}
                    >
                      <motion.div 
                        className={cn(
                          "w-full flex items-center justify-center font-mono font-bold py-2 rounded-t-xl transition-colors duration-300 border-t border-l border-r backdrop-blur-md shadow-2xl",
                          isHighlighted ? "bg-gradient-to-t from-indigo-500 to-cyan-400 text-white border-cyan-300 shadow-[0_0_25px_rgba(6,182,212,0.6)]" : 
                          isPivot ? "bg-gradient-to-t from-amber-600 to-orange-400 text-white border-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.5)]" : 
                          "bg-gradient-to-t from-slate-800 to-slate-700 text-slate-200 border-white/20 shadow-lg"
                        )}
                        style={{ height: `${50 + (val / Math.max(...array)) * 120}px` }}
                        animate={isHighlighted ? {
                          scale: [1, 1.05, 1],
                        } : {}}
                        transition={isHighlighted ? {
                          repeat: Infinity,
                          duration: 1.5
                        } : {}}
                      >
                        {val}
                      </motion.div>
                      <span className="text-[10px] font-mono text-slate-500 group-hover:text-cyan-400 transition-colors">idx:{idx}</span>
                      
                      {isPointer && (
                        <motion.div 
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className={cn(
                            "absolute -top-10 text-[10px] font-mono font-bold px-2 py-1 uppercase whitespace-nowrap z-10 rounded-md shadow-xl border backdrop-blur-md",
                            isPivot ? "bg-amber-500/20 text-amber-300 border-amber-500/50" : "bg-cyan-500/20 text-cyan-300 border-cyan-500/50"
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
                            isPivot ? "bg-amber-500" : "bg-cyan-500"
                          )}
                        />
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </section>

          {/* RECURSION TREE VIEW */}
          <section className="flex-1 min-h-[450px]">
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
              
              <div className="w-full h-full border border-white/10 bg-black/20 backdrop-blur-3xl rounded-3xl relative overflow-hidden flex items-center justify-center p-6 shadow-2xl ring-1 ring-white/5">
                {/* Subtle background grid */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
                
                {currentStep && (
                  <TreeView data={currentStep.tree} />
                )}
              </div>
          </section>

          {/* CONTROLS OVERLAY (FLOATING AT BOTTOM) */}
          <div className="sticky bottom-0 self-center bg-[#0f111a]/80 backdrop-blur-2xl border border-white/10 text-white px-8 py-5 flex items-center gap-8 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] rounded-3xl z-30 mb-6 ring-1 ring-white/5">
            <div className="flex items-center gap-3">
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
                className="w-14 h-14 flex items-center justify-center bg-gradient-to-br from-indigo-500 to-cyan-400 text-white hover:scale-110 active:scale-95 transition-all rounded-2xl shadow-[0_0_25px_rgba(6,182,212,0.4)] hover:shadow-[0_0_35px_rgba(6,182,212,0.6)] border border-cyan-300"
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

            <div className="h-10 w-[1px] bg-white/10" />

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400 font-bold tracking-widest">Speed</label>
              <div className="flex gap-1">
                {(Object.keys(SPEEDS) as Array<keyof typeof SPEEDS>).map(s => (
                  <button
                    key={s}
                    onClick={() => setSpeed(s)}
                    className={cn(
                      "px-3 py-1 text-[10px] font-bold font-mono border transition-all rounded-lg",
                      speed === s 
                        ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/50 shadow-[0_0_10px_rgba(6,182,212,0.2)]" 
                        : "bg-white/5 border-white/10 hover:border-white/30 text-slate-400 hover:text-white"
                    )}
                  >
                    {s.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-10 w-[1px] bg-white/10" />

            <div className="flex flex-col gap-2 min-w-[150px]">
              <div className="flex justify-between text-[10px] font-mono font-bold tracking-widest text-slate-400">
                <span>PROGRESS</span>
                <span className="text-cyan-400">{Math.round(((currentStepIdx + 1) / (steps.length || 1)) * 100)}%</span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden shadow-inner border border-white/5">
                <motion.div 
                   className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full" 
                   initial={{ width: 0 }}
                   animate={{ width: `${((currentStepIdx + 1) / (steps.length || 1)) * 100}%` }}
                />
              </div>
              <div className="text-[9px] font-mono text-slate-500 text-right font-bold">
                STEP {currentStepIdx + 1} / {steps.length || 1}
              </div>
            </div>
          </div>
        </div>

        {/* SIDEBAR - ANALYSIS/INFO */}
        <aside className="bg-black/20 backdrop-blur-2xl border-l border-white/10 overflow-y-auto">
          {/* STEP INFO */}
          <div className="p-8 border-b border-white/10">
            <h3 className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider mb-6 text-slate-400">
              <Info size={16} className="text-cyan-400" />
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
                      currentStep?.phase === 'divide' ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/30" :
                      currentStep?.phase === 'conquer' ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" :
                      currentStep?.phase === 'combine' ? "bg-orange-500/20 text-orange-300 border-orange-500/30" :
                      "bg-slate-500/20 text-slate-300 border-slate-500/30"
                    )}>
                      {currentStep?.phase}
                    </span>
                    <span className="text-[10px] text-cyan-500/70 ml-auto font-bold uppercase tracking-widest">[{currentStep?.description}]</span>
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
                  <span className="text-2xl font-sans font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">{currentStep?.operations || 0}</span>
                </div>
                <div className="px-2 space-y-4 pt-2">
                  <div className="flex items-center justify-between group">
                    <span className="text-[11px] font-mono text-slate-500 uppercase font-bold tracking-widest">Time</span>
                    <span className="text-[13px] font-mono font-black text-slate-300 group-hover:text-cyan-400 transition-colors">
                      {algorithm === 'merge-sort' ? 'O(n log n)' : 
                       algorithm === 'quick-sort' ? 'O(n log n)' : 
                       'O(log n)'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between group">
                    <span className="text-[11px] font-mono text-slate-500 uppercase font-bold tracking-widest">Space</span>
                    <span className="text-[13px] font-mono font-black text-slate-300 group-hover:text-amber-400 transition-colors">
                      {algorithm === 'merge-sort' ? 'O(n)' : 
                       algorithm === 'quick-sort' ? 'O(log n)' : 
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
              <Code2 size={16} className="text-indigo-400" />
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
        </aside>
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
                    <Activity size={14} className="text-indigo-400"/>
                    Input Dataset
                  </label>
                  <textarea 
                    value={array.join(', ')}
                    onChange={(e) => {
                      const vals = e.target.value.split(',').map(v => parseInt(v.trim())).filter(v => !isNaN(v));
                      setArray(vals);
                    }}
                    className="w-full bg-black/40 border border-white/10 p-5 font-mono text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 rounded-2xl shadow-inner transition-all resize-none"
                    placeholder="Enter numbers separated by commas"
                    rows={4}
                  />
                  <div className="flex gap-3">
                    <button 
                      onClick={() => setArray(Array.from({ length: 8 }, () => Math.floor(Math.random() * 100)))}
                      className="px-5 py-2.5 bg-white/5 text-slate-200 text-[10px] font-black uppercase tracking-wider rounded-xl border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all shadow-sm"
                    >
                      GENERATE RANDOM
                    </button>
                  </div>
                </div>

                {algorithm === 'binary-search' && (
                  <div className="space-y-4">
                    <label className="text-[11px] font-mono font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                      <ArrowDownToLine size={14} className="text-cyan-400" />
                      Target Value
                    </label>
                    <input 
                      type="number"
                      value={target}
                      onChange={(e) => setTarget(parseInt(e.target.value) || 0)}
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
  );
}

// Custom Tree Visualization Component
function TreeView({ data }: { data: TreeData[] }) {
  if (!data || data.length === 0) return null;

  return (
    <div className="w-full h-full flex flex-col items-center justify-start p-10 font-mono relative z-10">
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
          backgroundColor: node.status === 'active' ? '#4f46e5' : 'rgba(255, 255, 255, 0.05)',
          color: node.status === 'active' ? '#FFFFFF' : '#cbd5e1',
          borderColor: node.status === 'active' ? '#818cf8' : 'rgba(255, 255, 255, 0.1)',
          borderWidth: 1
        }}
        className={cn(
          "min-w-[100px] p-3 text-center relative z-20 rounded-2xl shadow-xl backdrop-blur-md transition-all duration-300",
          node.status === 'active' ? "shadow-[0_0_20px_rgba(99,102,241,0.5)]" : ""
        )}
      >
        <span className="text-[10px] block text-cyan-200/70 font-bold uppercase tracking-widest mb-1">{node.label}</span>
        <div className="text-xs font-black overflow-hidden text-ellipsis whitespace-nowrap text-white">
          {Array.isArray(node.value) ? `[${node.value.join(',')}]` : node.value}
        </div>
        
        {/* Connection points for lines */}
        {node.children && node.children.length > 0 && (
          <motion.div 
            initial={{ height: 0 }}
            animate={{ height: 80 }}
            className="absolute top-full left-1/2 w-[2px] bg-gradient-to-b from-indigo-500/50 to-transparent -translate-x-1/2 -z-10" 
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
