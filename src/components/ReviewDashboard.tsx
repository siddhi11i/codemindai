import React, { useState } from "react";
import { ShieldAlert, AlertTriangle, HelpCircle, Terminal, Trophy } from "lucide-react";
import { CodeReview } from "../types";

interface ReviewDashboardProps {
  review: CodeReview | null;
}

type TabType = "all" | "bugs" | "inefficiencies" | "smells" | "edgeCases";

export default function ReviewDashboard({ review }: ReviewDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [severityFilter, setSeverityFilter] = useState<"all" | "low" | "medium" | "high">("all");

  if (!review) {
    return (
      <div id="review-empty-box" className="p-12 text-center border-2 border-dashed border-[#1A1A1A] bg-[#F1F0E8] rounded-none flex flex-col items-center justify-center space-y-4 max-w-lg mx-auto">
        <ShieldAlert className="w-12 h-12 text-[#FF4D00]" />
        <h4 className="font-serif italic font-bold text-[#1A1A1A] text-lg">No Audit Catalog Compiled</h4>
        <p className="text-xs text-[#1A1A1A]/70 font-sans leading-relaxed">
          Verify memory safety limits & logic bottlenecks. Trigger **AI Mind Analysis** inside the editor panel to initiate automated compliance reporting.
        </p>
      </div>
    );
  }

  // Deduce visual color for score indices
  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-green-700 border-green-700 bg-green-50";
    if (score >= 65) return "text-orange-700 border-orange-700 bg-orange-50";
    return "text-[#FF4D00] border-[#FF4D00] bg-red-50";
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity.toLowerCase()) {
      case "high":
        return <span className="text-[9px] uppercase font-bold tracking-widest text-white px-2.5 py-0.5 rounded-none bg-[#FF4D00] border border-[#1A1A1A] flex items-center gap-1">Critical</span>;
      case "medium":
        return <span className="text-[9px] uppercase font-bold tracking-widest text-[#1A1A1A] px-2.5 py-0.5 rounded-none bg-orange-100 border border-[#1A1A1A] flex items-center gap-1">Warning</span>;
      default:
        return <span className="text-[9px] uppercase font-bold tracking-widest text-[#1A1A1A] px-2.5 py-0.5 rounded-none bg-[#F1F0E8] border border-[#1A1A1A] flex items-center gap-1">Muted</span>;
    }
  };

  const bugsCount = review.bugs?.length || 0;
  const ineffCount = review.inefficiencies?.length || 0;
  const smellCount = review.codeSmells?.length || 0;
  const edgeCount = review.edgeCases?.length || 0;
  const totalIssues = bugsCount + ineffCount + smellCount + edgeCount;

  // Filters logic
  const filteredBugs = (review.bugs || []).filter(
    (b) => severityFilter === "all" || b.severity.toLowerCase() === severityFilter
  );
  const filteredInefficiencies = (review.inefficiencies || []).filter(
    (i) => severityFilter === "all" || i.impact.toLowerCase() === severityFilter
  );

  return (
    <div id="review-dashboard-root" className="space-y-6">
      {/* Code Health Dashboard Stats Banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Health Index Meter */}
        <div id="health-index-card" className="md:col-span-2 bg-white border-2 border-[#1A1A1A] rounded-none p-6 flex items-center justify-between shadow-none relative overflow-hidden">
          <div className="space-y-2 pr-4">
            <span className="text-[#1A1A1A]/50 text-xs font-bold tracking-wider uppercase block">03.1 — Workspace Quality Grade</span>
            <p className="text-[#1A1A1A] text-xs font-serif italic leading-relaxed">
              {review.healthScore >= 80
                ? "Excellent quality with minor smells detected. Keep up the clean structure."
                : review.healthScore >= 60
                ? "Adequate design quality. Optimization highly recommended to clear debt."
                : "Critical security bugs and major logical blockages require remediation."}
            </p>
          </div>

          <div className="shrink-0 flex flex-col items-center">
            <div className={`w-20 h-20 rounded-none border-2 flex flex-col items-center justify-center font-mono ${getScoreColor(review.healthScore)}`}>
              <span className="text-2xl font-black">{review.healthScore}</span>
              <span className="text-[8px] uppercase tracking-widest text-inherit font-bold -mt-1">INDEX</span>
            </div>
          </div>
        </div>

        {/* Quick totals */}
        <div className="bg-white border-2 border-[#1A1A1A] rounded-none p-5 flex flex-col justify-between shadow-none">
          <div className="flex items-center justify-between text-[#1A1A1A]/70">
            <span className="text-xs font-bold uppercase tracking-wider">Static Findings</span>
            <AlertTriangle className="w-5 h-5 text-[#FF4D00]" />
          </div>
          <div className="mt-4">
            <span className="text-3xl font-black text-[#1A1A1A]">{totalIssues}</span>
            <span className="text-[10px] text-[#1A1A1A]/60 uppercase tracking-widest font-mono font-bold block">Items Highlighted</span>
          </div>
        </div>

        {/* Category Breakdown list */}
        <div className="bg-[#F1F0E8] border-2 border-[#1A1A1A] rounded-none p-4 flex flex-col justify-between shadow-none text-xs font-mono">
          <div className="space-y-1">
            <div className="flex justify-between items-center text-[#1A1A1A] pb-1 border-b border-[#1A1A1A]/20">
              <span className="font-bold">01. Bugs / Exploits</span>
              <span className="text-[#FF4D00] font-black">{bugsCount}</span>
            </div>
            <div className="flex justify-between items-center text-[#1A1A1A] py-1 border-b border-[#1A1A1A]/20">
              <span className="font-bold">02. Speed Blockers</span>
              <span className="text-[#FF4D00] font-black">{ineffCount}</span>
            </div>
            <div className="flex justify-between items-center text-[#1A1A1A] py-1">
              <span className="font-bold">03. Code Smells</span>
              <span className="text-blue-700 font-black">{smellCount}</span>
            </div>
          </div>
          <div className="text-[9px] text-[#1A1A1A]/60 italic font-sans flex items-center gap-1 mt-2 font-bold uppercase tracking-wider">
            <Trophy className="w-3.5 h-3.5 text-[#FF4D00]" /> High Impact Coverage
          </div>
        </div>
      </div>

      {/* Interactive Controls Bar: Category selection and Severity badges filter */}
      <div id="filter-controls-bar" className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-[#F1F0E8] p-3 rounded-none border-2 border-[#1A1A1A] shrink-0">
        {/* Category tabs */}
        <div className="flex flex-wrap gap-1.5">
          {(["all", "bugs", "inefficiencies", "smells", "edgeCases"] as TabType[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              id={`tab-filter-${tab}`}
              className={`py-1.5 px-3 rounded-none text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all ${
                activeTab === tab
                  ? "bg-[#1A1A1A] text-white"
                  : "hover:bg-white hover:text-[#1A1A1A] text-[#1A1A1A]/60"
              }`}
            >
              {tab === "edgeCases" ? "Edge Cases" : tab}
              <span className={`ml-1.5 text-[9px] font-mono px-1 font-bold ${activeTab === tab ? "bg-[#FF4D00] text-white" : "bg-[#1A1A1A]/10 text-[#1A1A1A]"}`}>
                {tab === "all"
                  ? totalIssues
                  : tab === "bugs"
                  ? bugsCount
                  : tab === "inefficiencies"
                  ? ineffCount
                  : tab === "smells"
                  ? smellCount
                  : edgeCount}
              </span>
            </button>
          ))}
        </div>

        {/* Severity selection */}
        {["all", "bugs", "inefficiencies"].includes(activeTab) && (
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/60">Severity:</span>
            <div className="flex gap-1 bg-white p-0.5 border border-[#1A1A1A]">
              {(["all", "high", "medium", "low"] as const).map((sev) => (
                <button
                  key={sev}
                  onClick={() => setSeverityFilter(sev)}
                  id={`sev-filter-${sev}`}
                  className={`py-1 px-2.5 rounded-none text-[9px] font-bold uppercase cursor-pointer transition-all ${
                    severityFilter === sev
                      ? "bg-[#FF4D00] text-white font-black"
                      : "hover:bg-[#F1F0E8] text-[#1A1A1A]/50"
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Issues Display Lists */}
      <div id="findings-list" className="space-y-4">
        {/* BUGS SECTION */}
        {["all", "bugs"].includes(activeTab) && (
          <div className="space-y-3">
            {activeTab !== "all" && <h4 className="text-[10px] font-bold text-[#FF4D00] uppercase tracking-widest font-mono">03.2 — CRITICAL REPO DEVIATIONS</h4>}
            {filteredBugs.map((bug, index) => (
              <div key={`bug-${index}`} className="group bg-white border-l-4 border-l-[#FF4D00] border-y-2 border-r-2 border-[#1A1A1A] p-5 rounded-none shadow-none transition-all">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="bg-[#FF4D00] text-white rounded-none p-1 border border-[#1A1A1A]">
                      <ShieldAlert className="w-4 h-4" />
                    </span>
                    <h4 className="text-xs font-bold text-[#1A1A1A] font-mono text-left">{bug.location}</h4>
                  </div>
                  {getSeverityBadge(bug.severity)}
                </div>
                <div className="mt-3 text-left pl-10 space-y-2">
                  <p className="text-xs text-[#1A1A1A] font-sans leading-relaxed">
                    <strong>Issue:</strong> {bug.issue}
                  </p>
                  <p className="text-xs text-[#1A1A1A] font-sans bg-[#F1F0E8] p-3 rounded-none border-l-2 border-[#1A1A1A] leading-relaxed font-normal">
                    <strong className="text-[#FF4D00] block font-mono text-[9px] uppercase tracking-widest font-bold mb-1">Recommended Remediation:</strong>
                    {bug.remediation}
                  </p>
                </div>
              </div>
            ))}
            {filteredBugs.length === 0 && activeTab === "bugs" && (
              <div className="text-center py-10 text-slate-400 text-xs font-serif italic">
                Awesome! No bugs matched the current filters.
              </div>
            )}
          </div>
        )}

        {/* INEFFICIENCIES SECTION */}
        {["all", "inefficiencies"].includes(activeTab) && (
          <div className="space-y-3">
            {activeTab !== "all" && <h4 className="text-[10px] font-bold text-amber-600 uppercase tracking-widest font-mono">03.3 — PERFORMANCE DEPRECIATIONS</h4>}
            {filteredInefficiencies.map((ineff, index) => (
              <div key={`ineff-${index}`} className="group bg-white border-l-4 border-l-orange-500 border-y-2 border-r-2 border-[#1A1A1A] p-5 rounded-none shadow-none transition-all">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="bg-orange-100 text-[#1A1A1A] rounded-none p-1 border border-[#1A1A1A]">
                      <AlertTriangle className="w-4 h-4" />
                    </span>
                    <h4 className="text-xs font-bold text-[#1A1A1A] font-mono text-left">{ineff.location}</h4>
                  </div>
                  {getSeverityBadge(ineff.impact)}
                </div>
                <div className="mt-3 text-left pl-10 space-y-2">
                  <p className="text-xs text-[#1A1A1A] font-sans leading-relaxed">
                    <strong>Performance Bottleneck:</strong> {ineff.description}
                  </p>
                  <p className="text-xs text-[#1A1A1A] font-sans bg-[#F1F0E8] p-3 rounded-none border-l-2 border-[#1A1A1A] leading-relaxed font-normal">
                    <strong className="text-[#FF4D00] block font-mono text-[9px] uppercase tracking-widest font-bold mb-1">Modernization Strategy:</strong>
                    {ineff.recommendation}
                  </p>
                </div>
              </div>
            ))}
            {filteredInefficiencies.length === 0 && activeTab === "inefficiencies" && (
              <div className="text-center py-10 text-slate-400 text-xs font-serif italic">
                Perfect! No inefficiencies matched the filters.
              </div>
            )}
          </div>
        )}

        {/* CODE SMELLS SECTION */}
        {["all", "smells"].includes(activeTab) && (
          <div className="space-y-3">
            {activeTab !== "all" && <h4 className="text-[10px] font-bold text-blue-700 uppercase tracking-widest font-mono">03.4 — GENERAL ARCHITECTURE SMELLS</h4>}
            {review.codeSmells && review.codeSmells.length > 0 ? (
              review.codeSmells.map((smell, index) => (
                <div key={`smell-${index}`} className="group bg-white border-l-4 border-l-blue-600 border-y-2 border-r-2 border-[#1A1A1A] p-5 rounded-none shadow-none transition-all">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="bg-[#F1F0E8] text-[#1A1A1A] rounded-none p-1 border border-[#1A1A1A]">
                        <Terminal className="w-4 h-4" />
                      </span>
                      <h4 className="text-xs font-bold text-[#1A1A1A] font-mono text-left">{smell.name}</h4>
                    </div>
                    <span className="text-[9px] font-mono font-bold text-[#1A1A1A]/70 bg-[#F1F0E8] border border-[#1A1A1A] px-2 py-0.5">
                      {smell.location}
                    </span>
                  </div>
                  <div className="mt-3 text-left pl-10 text-xs text-[#1A1A1A] font-serif italic leading-relaxed">
                    <strong>Description:</strong> {smell.description}
                  </div>
                </div>
              ))
            ) : (
              activeTab === "smells" && (
                <div className="text-center py-10 text-slate-400 text-xs font-serif italic">
                  Clean code! No smells analyzed.
                </div>
              )
            )}
          </div>
        )}

        {/* EDGE CASES SECTION */}
        {["all", "edgeCases"].includes(activeTab) && (
          <div className="space-y-3">
            {activeTab !== "all" && <h4 className="text-[10px] font-bold text-[#1A1A1A] uppercase tracking-widest font-mono">03.5 — BOUNDARY EDGE EXPERIMENTS</h4>}
            {review.edgeCases && review.edgeCases.length > 0 ? (
              review.edgeCases.map((ec, index) => (
                <div key={`edge-${index}`} className="group bg-white border-l-4 border-l-[#1A1A1A] border-y-2 border-r-2 border-[#1A1A1A] p-5 rounded-none shadow-none transition-all">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-[#1A1A1A] text-white rounded-none p-1 border border-[#1A1A1A] flex-shrink-0">
                      <HelpCircle className="w-4 h-4" />
                    </span>
                    <h4 className="text-xs font-bold text-[#1A1A1A] font-sans leading-snug text-left">{ec.description}</h4>
                  </div>
                  <div className="mt-3 text-left pl-10 space-y-2">
                    <p className="text-xs text-[#1A1A1A] leading-relaxed font-sans">
                      <strong className="text-[#FF4D00] pr-1">Trigger Condition:</strong> {ec.trigger}
                    </p>
                    <p className="text-xs text-[#1A1A1A] font-sans bg-[#F1F0E8] p-3 rounded-none border-l-2 border-[#1A1A1A] leading-relaxed font-normal">
                      <strong className="text-[#FF4D00] block font-mono text-[9px] uppercase tracking-widest font-bold mb-1">Defense Guard:</strong>
                      {ec.prevention}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              activeTab === "edgeCases" && (
                <div className="text-center py-10 text-slate-400 text-xs font-serif italic">
                  Wonderful! All standard edge boundaries are guarded.
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}
