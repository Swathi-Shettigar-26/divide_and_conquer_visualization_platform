/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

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
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans selection:bg-[#6366F1] selection:text-white">
      {/* HEADER / NAVIGATION */}
      <header className="border-b border-[#0F172A]/10 bg-white/50 backdrop-blur-md sticky top-0 z-30 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#6366F1] flex items-center justify-center text-white rounded-lg shadow-lg shadow-indigo-500/20">
            <GitFork size={24} />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight uppercase text-[#0F172A]">Algorithm Viz</h1>
            <p className="text-[10px] font-mono opacity-50 uppercase tracking-widest">Divide & Conquer v1.1</p>
          </div>
        </div>

        <nav className="flex items-center gap-1 bg-[#F1F5F9] p-1 border border-[#0F172A]/5 rounded-xl">
          {(['merge-sort', 'quick-sort', 'binary-search'] as AlgorithmType[]).map((type) => (
            <button
              key={type}
              onClick={() => setAlgorithm(type)}
              className={cn(
                "px-4 py-1.5 text-xs font-bold font-mono transition-all uppercase rounded-lg",
                algorithm === type 
                  ? "bg-[#6366F1] text-white shadow-md" 
                  : "hover:bg-[#0F172A]/5 opacity-60 hover:opacity-100"
              )}
            >
              {type.replace('-', ' ')}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => setShowConfig(!showConfig)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-[#0F172A]/10 text-[11px] font-bold font-mono hover:bg-[#F1F5F9] transition-all rounded-lg shadow-sm"
          >
            <Settings2 size={14} />
            CONFIG
          </button>
        </div>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-[1fr_320px] h-[calc(100vh-80px)] overflow-hidden">
        {/* VIEWPORT */}
        <div className="relative overflow-y-auto border-r border-[#0F172A]/10 p-8 flex flex-col gap-12 bg-white/30">
          {/* ARRAY VIEW */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="flex items-center gap-2 text-xs font-mono font-bold uppercase opacity-60">
                <BarChart3 size={14} className="text-[#6366F1]" />
                Visual Sequence
              </h2>
              <div className="text-[10px] font-mono opacity-40">
                LENGTH: {currentStepIdx === 0 ? array.length : (currentStep?.array.length || 0)}
              </div>
            </div>

            <div className="flex flex-wrap justify-center items-end gap-2 min-h-[160px] pb-4">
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
                      initial={{ opacity: 0, scale: 0.8, y: 20 }}
                      animate={{ 
                        opacity: 1, 
                        scale: isPivot || isPointer ? 1.05 : 1,
                        y: 0,
                        backgroundColor: isHighlighted ? '#6366F1' : isPivot ? '#F59E0B' : '#CBD5E1',
                        color: isHighlighted || isPivot ? '#FFFFFF' : '#0F172A',
                        borderColor: isPointer ? '#0F172A' : 'transparent',
                        borderWidth: isPointer ? 2 : 0,
                        boxShadow: isHighlighted ? '0 10px 15px -3px rgba(99, 102, 241, 0.4)' : 'none'
                      }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      transition={{ 
                        type: "spring", 
                        stiffness: 300, 
                        damping: 25,
                        layout: { duration: 0.4 }
                      }}
                      className={cn(
                        "w-12 flex flex-col items-center justify-end gap-2 group relative",
                        isHighlighted && "z-10"
                      )}
                    >
                      <motion.div 
                        className="w-full flex items-center justify-center font-mono font-bold py-2 border border-[#0F172A]/5 shadow-sm rounded-t-lg"
                        style={{ height: `${40 + (val / Math.max(...array)) * 100}px` }}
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
                      <span className="text-[9px] font-mono opacity-40 group-hover:opacity-100 transition-opacity">idx:{idx}</span>
                      
                      {isPointer && (
                        <motion.div 
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute -top-8 text-[9px] font-mono font-bold bg-[#0F172A] text-white px-1.5 py-0.5 uppercase whitespace-nowrap z-10 rounded shadow-lg"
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
                          animate={{ height: 'calc(100% + 12px)' }}
                          className="absolute bottom-0 w-[2px] bg-[#0F172A] opacity-10 -z-10"
                        />
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </section>

          {/* RECURSION TREE VIEW */}
          <section className="flex-1 min-h-[400px]">
             <div className="flex items-center justify-between mb-6">
                <h2 className="flex items-center gap-2 text-xs font-mono font-bold uppercase opacity-60">
                  <GitFork size={14} className="text-[#6366F1]" />
                  Call Stack Tree
                </h2>
                <div className="flex gap-4">
                  <div className="text-[10px] font-mono opacity-40">DEPTH: {currentStep?.depth || 0}</div>
                  <div className="text-[10px] font-mono opacity-40">SIZE: {currentStep?.subproblemSize || 0}</div>
                </div>
              </div>
              
              <div className="w-full h-full border border-[#0F172A]/10 bg-white/20 rounded-2xl relative overflow-hidden flex items-center justify-center p-4 shadow-inner">
                {currentStep && (
                  <TreeView data={currentStep.tree} />
                )}
              </div>
          </section>

          {/* CONTROLS OVERLAY (FLOATING AT BOTTOM) */}
          <div className="sticky bottom-0 self-center bg-white border border-[#0F172A]/10 text-[#0F172A] px-8 py-4 flex items-center gap-8 shadow-2xl rounded-2xl z-30 mb-4 ring-1 ring-black/5">
            <div className="flex items-center gap-2">
              <button 
                onClick={handleReset}
                className="p-2 hover:bg-[#F1F5F9] rounded-xl transition-colors disabled:opacity-20"
                disabled={currentStepIdx === 0}
              >
                <RefreshCcw size={18} />
              </button>
              <button 
                onClick={() => setCurrentStepIdx(prev => Math.max(0, prev - 1))}
                className="p-2 hover:bg-[#F1F5F9] rounded-xl transition-colors disabled:opacity-20"
                disabled={currentStepIdx === 0}
              >
                <SkipBack size={18} />
              </button>
              
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className="w-12 h-12 flex items-center justify-center bg-[#6366F1] text-white hover:scale-105 transition-transform rounded-xl shadow-lg shadow-indigo-500/30"
              >
                {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
              </button>

              <button 
                onClick={() => setCurrentStepIdx(prev => Math.min(steps.length - 1, prev + 1))}
                className="p-2 hover:bg-[#F1F5F9] rounded-xl transition-colors disabled:opacity-20"
                disabled={currentStepIdx === steps.length - 1}
              >
                <SkipForward size={18} />
              </button>
            </div>

            <div className="h-8 w-[1px] bg-[#0F172A]/10" />

            <div className="flex flex-col gap-1">
              <label className="text-[9px] font-mono uppercase opacity-50 font-bold">Speed</label>
              <div className="flex gap-1">
                {(Object.keys(SPEEDS) as Array<keyof typeof SPEEDS>).map(s => (
                  <button
                    key={s}
                    onClick={() => setSpeed(s)}
                    className={cn(
                      "px-2 py-0.5 text-[9px] font-mono border border-[#0F172A]/10 hover:border-[#6366F1] transition-colors rounded-md",
                      speed === s && "bg-[#6366F1] text-white border-[#6366F1]"
                    )}
                  >
                    {s.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-8 w-[1px] bg-[#0F172A]/10" />

            <div className="flex flex-col gap-0.5 min-w-[120px]">
              <div className="flex justify-between text-[10px] font-mono font-bold">
                <span>PROGRESS</span>
                <span>{Math.round(((currentStepIdx + 1) / steps.length) * 100)}%</span>
              </div>
              <div className="w-full h-1.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                <motion.div 
                   className="h-full bg-[#6366F1] rounded-full" 
                   initial={{ width: 0 }}
                   animate={{ width: `${((currentStepIdx + 1) / steps.length) * 100}%` }}
                />
              </div>
              <div className="text-[9px] font-mono opacity-40 text-right">
                {currentStepIdx + 1} / {steps.length}
              </div>
            </div>
          </div>
        </div>

        {/* SIDEBAR - ANALYSIS/INFO */}
        <aside className="bg-[#F1F5F9]/50 backdrop-blur-xl border-l border-[#0F172A]/10 overflow-y-auto">
          {/* STEP INFO */}
          <div className="p-6 border-b border-[#0F172A]/5">
            <h3 className="flex items-center gap-2 text-[10px] font-mono font-bold uppercase mb-4 text-[#0F172A]/60">
              <Info size={14} className="text-[#6366F1]" />
              Analysis
            </h3>
            <div className="p-5 bg-white border border-[#0F172A]/5 rounded-2xl text-[#0F172A] font-mono text-sm min-h-[140px] flex flex-col justify-between overflow-hidden shadow-sm">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStepIdx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex items-center gap-1 mb-3">
                    <span className={cn(
                      "px-2 py-0.5 text-[9px] font-bold uppercase rounded-md shadow-sm",
                      currentStep?.phase === 'divide' ? "bg-blue-100 text-blue-700" :
                      currentStep?.phase === 'conquer' ? "bg-green-100 text-green-700" :
                      currentStep?.phase === 'combine' ? "bg-orange-100 text-orange-700" :
                      "bg-slate-100 text-slate-700"
                    )}>
                      {currentStep?.phase}
                    </span>
                    <span className="text-[10px] opacity-40 ml-auto font-bold uppercase">[{currentStep?.description}]</span>
                  </div>
                  <p className="leading-relaxed text-xs opacity-80">{currentStep?.message}</p>
                </motion.div>
              </AnimatePresence>
              <ChevronRight className="self-end opacity-20" size={16} />
            </div>
          </div>

          {/* COMPLEXITY METER */}
          <div className="p-6 border-b border-[#0F172A]/5 space-y-6">
            <div>
              <h3 className="flex items-center gap-2 text-[10px] font-mono font-bold uppercase mb-4 text-[#0F172A]/60">
                <Zap size={14} className="text-[#F59E0B]" />
                Complexity metrics
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-white/40 rounded-xl border border-white/60">
                  <span className="text-[11px] font-mono opacity-50 uppercase font-bold">Ops count</span>
                  <span className="text-lg font-mono font-black text-[#6366F1]">{currentStep?.operations || 0}</span>
                </div>
                <div className="px-1 space-y-3">
                  <div className="flex items-center justify-between group">
                    <span className="text-[10px] font-mono opacity-50 uppercase font-bold">Time</span>
                    <span className="text-[11px] font-mono font-black group-hover:text-[#6366F1] transition-colors">
                      {algorithm === 'merge-sort' ? 'O(n log n)' : 
                       algorithm === 'quick-sort' ? 'O(n log n)' : 
                       'O(log n)'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between group">
                    <span className="text-[10px] font-mono opacity-50 uppercase font-bold">Space</span>
                    <span className="text-[11px] font-mono font-black group-hover:text-[#F59E0B] transition-colors">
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
          <div className="p-6">
            <h3 className="flex items-center gap-2 text-[10px] font-mono font-bold uppercase mb-4 text-[#0F172A]/60">
              <Code2 size={14} className="text-slate-400" />
              Logic Pattern
            </h3>
            <div className="bg-[#0F172A] p-4 rounded-2xl shadow-xl">
              <pre className="text-[9px] font-mono leading-relaxed overflow-x-auto whitespace-pre text-indigo-300/80">
{algorithm === 'merge-sort' ? 
`<span className="text-indigo-400">void</span> mergeSort(int arr[], int l, int r) {
  <span className="text-amber-400">if</span> (l < r) {
    <span className="text-indigo-400">int</span> m = l + (r - l) / 2;
    <span className="text-slate-400">// Divide</span>
    mergeSort(arr, l, m);
    mergeSort(arr, m + 1, r);
    <span className="text-slate-400">// Combine</span>
    merge(arr, l, m, r);
  }
}` : algorithm === 'quick-sort' ?
`<span className="text-indigo-400">void</span> quickSort(int arr[], int low, int high) {
  <span className="text-amber-400">if</span> (low < high) {
    <span className="text-slate-400">// Divide (Partition)</span>
    <span className="text-indigo-400">int</span> pi = partition(arr, low, high);
    <span className="text-slate-400">// Conquer</span>
    quickSort(arr, low, pi - 1);
    quickSort(arr, pi + 1, high);
  }
}` : 
`<span className="text-indigo-400">int</span> binarySearch(int arr[], int l, int r, int x) {
  <span className="text-amber-400">if</span> (r >= l) {
    <span className="text-indigo-400">int</span> mid = l + (r - l) / 2;
    <span className="text-slate-400">// Divide & Conquer</span>
    <span className="text-amber-400">if</span> (arr[mid] == x) <span className="text-amber-400">return</span> mid;
    <span className="text-amber-400">if</span> (arr[mid] > x) 
      <span className="text-amber-400">return</span> binarySearch(arr, l, mid - 1, x);
    <span className="text-amber-400">return</span> binarySearch(arr, mid + 1, r, x);
  }
  <span className="text-amber-400">return</span> -1;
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
               className="fixed inset-0 bg-[#0F172A]/40 z-40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="fixed top-0 right-0 w-full max-w-sm h-full bg-[#F8FAFC] z-50 border-l border-[#0F172A]/10 shadow-2xl p-8"
            >
              <div className="flex justify-between items-center mb-12">
                <div>
                  <h2 className="text-2xl font-black tracking-tight uppercase">Settings</h2>
                  <p className="text-[10px] font-mono opacity-50 uppercase">Configure visualization parameters</p>
                </div>
                <button onClick={() => setShowConfig(false)} className="p-2 hover:bg-[#F1F5F9] rounded-xl transition-colors">
                   <ChevronRight size={24} />
                </button>
              </div>

              <div className="space-y-10">
                <div className="space-y-4">
                  <label className="text-[10px] font-mono font-black uppercase opacity-40">Input Dataset</label>
                  <textarea 
                    value={array.join(', ')}
                    onChange={(e) => {
                      const vals = e.target.value.split(',').map(v => parseInt(v.trim())).filter(v => !isNaN(v));
                      setArray(vals);
                    }}
                    className="w-full bg-white border border-[#0F172A]/10 p-5 font-mono text-xs focus:outline-none focus:ring-4 focus:ring-[#6366F1]/10 rounded-2xl shadow-sm transition-all"
                    placeholder="Enter numbers separated by commas"
                    rows={4}
                  />
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setArray(Array.from({ length: 8 }, () => Math.floor(Math.random() * 100)))}
                      className="px-4 py-2 bg-[#F1F5F9] text-[#0F172A] text-[10px] font-black uppercase tracking-wider rounded-lg border border-[#0F172A]/5 hover:bg-white transition-all shadow-sm"
                    >
                      GENERATE RANDOM
                    </button>
                  </div>
                </div>

                {algorithm === 'binary-search' && (
                  <div className="space-y-4">
                    <label className="text-[10px] font-mono font-black uppercase opacity-40">Target Value</label>
                    <input 
                      type="number"
                      value={target}
                      onChange={(e) => setTarget(parseInt(e.target.value) || 0)}
                      className="w-full bg-white border border-[#0F172A]/10 p-5 font-mono text-sm rounded-2xl"
                    />
                  </div>
                )}

                <div className="p-6 rounded-2xl bg-indigo-50 border border-indigo-100 space-y-2">
                  <div className="flex items-center gap-2 text-[#6366F1]">
                    <Layers size={14} />
                    <h4 className="text-[10px] font-mono font-black uppercase">Algorithmic Tip</h4>
                  </div>
                  <p className="text-xs text-indigo-900/60 leading-relaxed italic">
                    Divide and conquer algorithms excel at breaking O(n²) problems into O(n log n) by recursively partitioning data into smaller subproblems.
                  </p>
                </div>
              </div>

              <div className="absolute bottom-8 left-8 right-8">
                 <button 
                  onClick={() => {
                    generateSteps();
                    setShowConfig(false);
                  }}
                  className="w-full bg-[#6366F1] text-white py-5 rounded-2xl font-black tracking-widest text-sm hover:scale-[1.02] active:scale-100 transition-all shadow-xl shadow-indigo-500/30"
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

  const nodeWidth = 60;
  const nodeHeight = 40;
  const levelHeight = 80;

  // Simple recursive layout calculation
  // Returns { id, x, y, children }
  const getLayout = (node: TreeData, xIdx: number, level: number, offset: number): any => {
    const x = xIdx * offset;
    const y = level * levelHeight;
    const children = node.children ? 
      node.children.map((child, i) => getLayout(child, i === 0 ? xIdx - 1 : xIdx + 1, level + 1, offset / 2)) : 
      [];
    
    return { ...node, x, y, children };
  };

  // For visualization, we'll use a simpler layout for now that fits the space
  // In a real app we'd use D3's tree layout or a similar algorithm
  return (
    <div className="w-full h-full flex flex-col items-center justify-start p-10 font-mono">
       <ul className="flex flex-col gap-16 items-center">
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
        initial={{ scale: 0 }}
        animate={{ 
          scale: 1,
          backgroundColor: node.status === 'active' ? '#6366F1' : '#E2E8F0',
          color: node.status === 'active' ? '#FFFFFF' : '#0F172A',
          borderColor: node.status === 'active' ? '#6366F1' : '#0F172A',
          borderWidth: 1
        }}
        className="w-24 p-2 text-center shadow-lg relative z-10 rounded-xl"
      >
        <span className="text-[9px] block opacity-50 font-bold uppercase">{node.label}</span>
        <div className="text-[9px] font-black overflow-hidden text-ellipsis whitespace-nowrap">
          {Array.isArray(node.value) ? `[${node.value.join(',')}]` : node.value}
        </div>
        
        {/* Connection points for lines */}
        {node.children && node.children.length > 0 && (
          <motion.div 
            initial={{ height: 0 }}
            animate={{ height: 64 }}
            className="absolute top-full left-1/2 w-[1px] bg-[#0F172A]/10 -translate-x-1/2" 
          />
        )}
      </motion.div>
      
      {node.children && node.children.length > 0 && (
        <ul className="flex gap-4 mt-16 relative">
          {/* Horizontal connecting line */}
          {node.children.length > 1 && (
            <motion.div 
              initial={{ width: 0, left: '50%', right: '50%' }}
              animate={{ width: '50%', left: '25%', right: '25%' }}
              className="absolute top-0 h-[1px] bg-[#0F172A]/10" 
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

