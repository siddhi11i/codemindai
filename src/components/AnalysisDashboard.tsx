import { Network, Activity, FileCheck, HelpCircle, Layers } from "lucide-react";
import { Overview } from "../types";

interface AnalysisDashboardProps {
  overview: Overview | null;
}

export default function AnalysisDashboard({ overview }: AnalysisDashboardProps) {
  if (!overview) {
    return (
      <div id="analysis-empty-box" className="p-12 text-center border-2 border-dashed border-[#1A1A1A] bg-[#F1F0E8] rounded-none flex flex-col items-center justify-center space-y-4 max-w-lg mx-auto">
        <Activity className="w-12 h-12 text-[#FF4D00]" />
        <h4 className="font-serif italic font-bold text-[#1A1A1A] text-lg">Awaiting Codebase Evaluation</h4>
        <p className="text-xs text-[#1A1A1A]/70 font-sans leading-relaxed">
          Map component dependencies & interactive file hierarchies. Trigger **AI Mind Analysis** in the Workspace panel to initiate architectural pipeline flow.
        </p>
      </div>
    );
  }

  return (
    <div id="analysis-dashboard-root" className="space-y-8">
      {/* Code Overview Card */}
      <div id="codebase-summary-card" className="bg-white border-2 border-[#1A1A1A] rounded-none p-6 shadow-none relative overflow-hidden">
        <div className="absolute top-0 left-0 w-2 bg-[#FF4D00] h-full" />
        <div className="flex items-center gap-3 mb-4 pl-2">
          <Layers className="text-[#1A1A1A] w-5 h-5 shrink-0" />
          <h3 className="text-sm font-black uppercase tracking-wider text-[#1A1A1A]">02.1 — Architect's Core Digest</h3>
        </div>
        <p className="text-[#1A1A1A] text-sm leading-relaxed font-serif italic whitespace-pre-wrap pl-2">
          {overview.summary}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Step-by-Step Execution Flow Timeline */}
        <div id="execution-flow-section" className="bg-white border-2 border-[#1A1A1A] rounded-none p-6 shadow-none">
          <div className="flex items-center gap-3 mb-6">
            <Activity className="text-[#FF4D00] w-5 h-5 shrink-0" />
            <h3 className="text-sm font-black uppercase tracking-wider text-[#1A1A1A]">02.2 — Pipeline Execution Flow</h3>
          </div>

          <div id="execution-timeline-steps" className="relative pl-6 space-y-6 before:absolute before:inset-y-0 before:left-2 before:w-0.5 before:bg-[#1A1A1A]/35">
            {overview.executionFlow && overview.executionFlow.length > 0 ? (
              overview.executionFlow.map((step, index) => (
                <div key={index} className="relative group">
                  {/* Timeline indicator node */}
                  <span className="absolute -left-[22px] top-1.5 flex items-center justify-center w-3 h-3 rounded-none bg-white border-2 border-[#1A1A1A] group-hover:bg-[#FF4D00] transition-colors" />
                  <div className="bg-[#F1F0E8] p-3 rounded-none border border-[#1A1A1A]/35 hover:border-[#1A1A1A] transition-all">
                    <span className="text-[10px] font-mono font-bold text-[#FF4D00] mb-1 block uppercase tracking-wider">
                      Stage {index + 1}
                    </span>
                    <p className="text-[#1A1A1A] text-xs font-sans leading-relaxed">
                      {step}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-slate-400 text-xs font-serif italic">
                No step-by-step execution path mapping returned.
              </div>
            )}
          </div>
        </div>

        {/* Module Relationships Explanation & Diagram */}
        <div id="module-relationships-section" className="bg-white border-2 border-[#1A1A1A] rounded-none p-6 shadow-none flex flex-col">
          <div className="flex items-center gap-3 mb-4 shrink-0">
            <Network className="text-[#1A1A1A] w-5 h-5 shrink-0" />
            <h3 className="text-sm font-black uppercase tracking-wider text-[#1A1A1A]">02.3 — Dependencies & Import Tree</h3>
          </div>

          <div className="flex-1 bg-[#F1F0E8] p-4 rounded-none border border-[#1A1A1A]/30 mb-4 overflow-y-auto max-h-[300px]">
            <h4 className="text-[10px] font-bold text-[#1A1A1A]/60 mb-2 font-mono tracking-widest uppercase">Imports & Coupling Pattern</h4>
            <div className="text-xs text-[#1A1A1A] font-sans leading-relaxed whitespace-pre-wrap">
              {overview.moduleRelationships}
            </div>
          </div>

          {/* Inline textual visualization panel of relationships */}
          <div className="bg-[#F1F0E8] p-3 rounded-none border border-[#1A1A1A] flex items-center gap-2.5">
            <HelpCircle className="w-5 h-5 text-[#FF4D00] shrink-0" />
            <p className="text-[10px] text-[#1A1A1A]/80 leading-normal font-sans">
              <strong>Tip:</strong> Modules lower down in functions or imports usually contain general helpers. Click any file in the workspace to view exact dependencies using Code Assistant.
            </p>
          </div>
        </div>
      </div>

      {/* Module/File Responsibilities Grid */}
      <div id="module-responsibilities-grid-section" className="bg-white border-2 border-[#1A1A1A] rounded-none p-6 shadow-none">
        <div className="flex items-center gap-3 mb-6">
          <FileCheck className="text-[#FF4D00] w-5 h-5 shrink-0" />
          <h3 className="text-sm font-black uppercase tracking-wider text-[#1A1A1A]">02.4 — Module Integrity & Role Assessment</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {overview.responsibilities && overview.responsibilities.length > 0 ? (
            overview.responsibilities.map((module, i) => (
              <div
                key={i}
                className="bg-[#F1F0E8] p-4 rounded-none border border-[#1A1A1A]/60 hover:border-[#1A1A1A] transition-all relative group"
              >
                <div className="absolute top-3 right-3 w-1.5 h-1.5 bg-[#1A1A1A] group-hover:bg-[#FF4D00] transition-colors" />
                <h4 className="text-xs font-mono font-bold text-[#1A1A1A] truncate pr-4 mb-2 uppercase">
                  {module.fileOrModule}
                </h4>
                <p className="text-[#1A1A1A]/85 text-xs font-serif italic leading-relaxed">
                  {module.purpose}
                </p>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-6 text-slate-400 text-xs font-serif italic">
              No component roles analyzed.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
