import React, { useState } from "react";
import { Zap, Copy, Check, Info, LayoutGrid, Columns, TrendingUp } from "lucide-react";
import { Optimization } from "../types";

interface OptimizationsDashboardProps {
  optimizations: Optimization[] | null;
}

export default function OptimizationsDashboard({ optimizations }: OptimizationsDashboardProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [isSplitLayout, setIsSplitLayout] = useState(true);

  const handleCopyCode = (code: string, index: number) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  if (!optimizations || optimizations.length === 0) {
    return (
      <div id="optimizations-empty-box" className="p-12 text-center border-2 border-dashed border-[#1A1A1A] bg-[#F1F0E8] rounded-none flex flex-col items-center justify-center space-y-4 max-w-lg mx-auto">
        <Zap className="w-12 h-12 text-[#FF4D00]" />
        <h4 className="font-serif italic font-bold text-[#1A1A1A] text-lg">No Optimization Metrics Defined</h4>
        <p className="text-xs text-[#1A1A1A]/70 font-sans leading-relaxed">
          Vector loops and algorithmic optimization recipes will be generated upon triggering the **AI Mind Analysis** in the Workspace console.
        </p>
      </div>
    );
  }

  return (
    <div id="optimizations-dashboard-root" className="space-y-8 text-left">
      {/* Header controls select layout styling */}
      <div id="ops-controls" className="flex items-center justify-between shrink-0 bg-[#F1F0E8] p-4 rounded-none border-2 border-[#1A1A1A]">
        <div className="flex items-center gap-2">
          <TrendingUp className="text-[#FF4D00] w-5 h-5 shrink-0" />
          <div>
            <h3 className="text-xs font-bold text-[#1A1A1A] tracking-widest uppercase font-mono">04.1 — Performance & Cleanliness Enhancements</h3>
            <span className="text-[10px] text-[#1A1A1A]/60 font-sans block mt-0.5 font-bold uppercase">Profiling matched {optimizations.length} optimization suggestions</span>
          </div>
        </div>

        {/* Layout toggle buttons */}
        <div className="flex bg-white p-0.5 border border-[#1A1A1A]">
          <button
            onClick={() => setIsSplitLayout(true)}
            id="layout-split-btn"
            className={`flex items-center gap-1.5 py-1 px-3 rounded-none text-[9px] font-bold tracking-widest uppercase transition-all cursor-pointer ${
              isSplitLayout
                ? "bg-[#1A1A1A] text-white"
                : "text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
            }`}
            title="Split comparison screen side-by-side"
          >
            <Columns className="w-3.5 h-3.5" /> Split
          </button>
          <button
            onClick={() => setIsSplitLayout(false)}
            id="layout-stack-btn"
            className={`flex items-center gap-1.5 py-1 px-3 rounded-none text-[9px] font-bold tracking-widest uppercase transition-all cursor-pointer ${
              !isSplitLayout
                ? "bg-[#1A1A1A] text-white"
                : "text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
            }`}
            title="Stack comparison screen top-to-bottom"
          >
            <LayoutGrid className="w-3.5 h-3.5" /> Stacked
          </button>
        </div>
      </div>

      {/* Optimizations comparative cards list */}
      <div id="optimizations-list" className="space-y-6">
        {optimizations.map((opt, index) => (
          <div key={index} className="bg-white border-2 border-[#1A1A1A] rounded-none overflow-hidden shadow-none">
            {/* Top Info Header */}
            <div className="bg-[#F1F0E8] px-5 py-4 border-b-2 border-slate-900 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[9px] uppercase font-mono bg-[#1A1A1A] text-white px-2 py-0.5 font-bold">
                    Opt. #{index + 1}
                  </span>
                  <h4 className="text-xs uppercase tracking-wider font-bold text-[#1A1A1A] font-sans">{opt.title}</h4>
                </div>
                <span className="text-[10px] font-mono text-[#1A1A1A]/60 block">{opt.location}</span>
               </div>

              <div className="flex items-center gap-3">
                <span className="text-[9px] uppercase font-bold tracking-widest text-[#1A1A1A] bg-emerald-50 border border-[#1A1A1A] px-3 py-1 flex items-center gap-1.5 font-mono">
                  <Zap className="w-3.5 h-3.5 text-[#FF4D00] fill-[#FF4D00]" /> {opt.impact}
                </span>
                <button
                  onClick={() => handleCopyCode(opt.improvedCode, index)}
                  id={`copy-improved-code-btn-${index}`}
                  className="p-2 bg-[#1A1A1A] hover:bg-[#FF4D00] text-white rounded-none border border-[#1A1A1A] transition-all cursor-pointer text-xs flex items-center gap-1.5"
                  title="Copy optimized replacement code snippet"
                >
                  {copiedIndex === index ? (
                    <>
                      <Check className="w-4 h-4 text-white" />
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-white">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-white" />
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-white">Copy Snippet</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Structured Comparison Code Box split screen */}
            <div className="p-5 space-y-4">
              {isSplitLayout ? (
                /* Split side-by-side view */
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Original Code */}
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-[#1A1A1A]/60 mb-1">Original Segment</span>
                    <div className="relative flex-1 bg-[#F1F0E8] p-4 rounded-none border border-red-300 overflow-x-auto select-text font-mono text-xs leading-5 text-red-900 h-[260px]">
                      <pre className="whitespace-pre">{opt.originalCode || "// No original snippet specified"}</pre>
                    </div>
                  </div>

                  {/* Improved Code */}
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-green-700 mb-1 flex items-center gap-1">
                      Improved Code <Zap className="w-3 h-3 fill-[#FF4D00] text-[#FF4D00]" />
                    </span>
                    <div className="relative flex-1 bg-[#F1F0E8] p-4 rounded-none border border-green-400 overflow-x-auto select-text font-mono text-xs leading-5 text-green-900 h-[260px]">
                      <pre className="whitespace-pre">{opt.improvedCode || "// No improved code segment specified"}</pre>
                    </div>
                  </div>
                </div>
              ) : (
                /* Column Stacked View */
                <div className="space-y-3">
                  {/* Original Stacked */}
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-[#1A1A1A]/60 mb-1">Original Code Segment</span>
                    <div className="bg-[#F1F0E8] p-4 rounded-none border border-red-300 overflow-x-auto text-red-900 font-mono text-xs leading-5 max-h-[220px]">
                      <pre className="whitespace-pre">{opt.originalCode}</pre>
                    </div>
                  </div>

                  {/* Arrow Indicator separator */}
                  <div className="flex items-center justify-center -my-1 text-[#1A1A1A] gap-1">
                    <ArrowDownIcon className="w-5 h-5 text-[#FF4D00]" />
                  </div>

                  {/* Optimized Stacked */}
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-green-700 mb-1">Optimized Replacement Snippet</span>
                    <div className="bg-[#F1F0E8] p-4 rounded-none border border-green-400 overflow-x-auto text-green-900 font-mono text-xs leading-5 max-h-[220px]">
                      <pre className="whitespace-pre">{opt.improvedCode}</pre>
                    </div>
                  </div>
                </div>
              )}

              {/* In-depth reasoning and performance index metrics description */}
              <div className="bg-[#F1F0E8] p-4 rounded-none border-l-4 border-[#1A1A1A] leading-relaxed font-sans mt-3">
                <div className="flex items-start gap-2.5">
                  <Info className="w-5 h-5 text-[#FF4D00] shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-xs font-bold text-[#1A1A1A] font-mono tracking-tight mb-1 uppercase">Reasoning & Structural Context</h5>
                    <p className="text-xs text-[#1A1A1A]/80 leading-normal font-serif italic">
                      {opt.explanation}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Custom arrow icon helper
function ArrowDownIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
    </svg>
  );
}
