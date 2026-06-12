import React, { useState } from "react";
import {
  FolderCode,
  Sparkles,
  Layers,
  ShieldCheck,
  Zap,
  MessageSquare,
  HelpCircle,
  TrendingUp,
  Files,
  ArrowRight,
  Database,
  Cpu,
  RefreshCw,
  Clock,
  Terminal
} from "lucide-react";
import { AnalyzedFile, CodebaseAnalysis, ChatMessage } from "./types";
import { DEMO_FILES } from "./data/demoFiles";
import FileWorkspace from "./components/FileWorkspace";
import AnalysisDashboard from "./components/AnalysisDashboard";
import ReviewDashboard from "./components/ReviewDashboard";
import OptimizationsDashboard from "./components/OptimizationsDashboard";
import ProgrammingAssistant from "./components/ProgrammingAssistant";

type TabType = "workspace" | "structure" | "review" | "optimizations" | "chat";

export default function App() {
  const [files, setFiles] = useState<AnalyzedFile[]>(DEMO_FILES);
  const [selectedFilePath, setSelectedFilePath] = useState<string | null>("src/taskSolver.ts");
  const [activeTab, setActiveTab] = useState<TabType>("workspace");

  // Loading States
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Analysis Result
  const [analysisResult, setAnalysisResult] = useState<CodebaseAnalysis | null>(null);

  // Assistant Chat states
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);

  // Statistics summaries
  const totalLines = files.reduce((acc, f) => acc + f.content.split("\n").length, 0);
  const totalBytes = files.reduce((acc, f) => acc + f.size, 0);

  // 1. Trigger Full AI Codebase Analysis call
  const handleAnalyzeCodebase = async () => {
    if (files.length === 0) return;
    setIsAnalyzing(true);
    setErrorText(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ files }),
      });

      if (!response.ok) {
        const errObj = await response.json();
        throw new Error(errObj.error || "Server failed to compute code reviews.");
      }

      const result: CodebaseAnalysis = await response.json();
      setAnalysisResult(result);

      // Auto route to show findings immediately
      setActiveTab("structure");
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "Unable to parse files under current context volume.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 2. Chat Assistant Dispatcher
  const handleSendMessage = async (userMsg: string): Promise<string> => {
    if (!userMsg.trim()) return "";
    setIsChatLoading(true);

    const userMessageObj: ChatMessage = {
      id: Math.random().toString(),
      sender: "user",
      text: userMsg,
      timestamp: new Date().toLocaleTimeString(),
    };

    const updatedHistory = [...chatHistory, userMessageObj];
    setChatHistory(updatedHistory);

    try {
      // Map history format for server
      const serverHistory = updatedHistory.map((m) => ({
        role: m.sender,
        content: m.text,
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          files,
          message: userMsg,
          history: serverHistory,
        }),
      });

      if (!res.ok) {
        throw new Error("Chat assistant backend reported an error.");
      }

      const data = await res.json();
      const assistantMessageText = data.reply || "I encountered an issue gathering code blocks.";

      setChatHistory((prev) => [
        ...prev,
        {
          id: Math.random().toString(),
          sender: "assistant",
          text: assistantMessageText,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);

      return assistantMessageText;
    } catch (err: any) {
      console.error(err);
      const errorResponse = "Sorry, I ran into an error connecting to CodeMind AI's reasoning module.";
      setChatHistory((prev) => [
        ...prev,
        {
          id: Math.random().toString(),
          sender: "assistant",
          text: errorResponse,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
      return errorResponse;
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleClearChatHistory = () => {
    setChatHistory([]);
  };

  const loadPresetDemo = () => {
    setFiles(DEMO_FILES);
    setSelectedFilePath("src/taskSolver.ts");
    setAnalysisResult(null);
    setChatHistory([]);
    setErrorText(null);
    setActiveTab("workspace");
  };

  return (
    <div id="codemind-main-container" className="min-h-screen bg-[#F8F7F2] text-[#1A1A1A] font-sans flex flex-col selection:bg-[#1A1A1A] selection:text-white antialiased">
      {/* Editorial Aesthetic Layout Frame */}
      <header id="codemind-app-header" className="sticky top-0 z-40 bg-white border-b-2 border-[#1A1A1A] px-6 py-4 shrink-0">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-end justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-[#1A1A1A] text-white p-3 rounded-none">
              <FolderCode className="w-6 h-6" />
            </div>
            <div className="text-left">
              <span className="text-[10px] uppercase tracking-[0.3em] font-black opacity-50 block">AI-Powered Code Intelligence</span>
              <h1 className="text-4xl md:text-5xl font-black tracking-tighter m-0 uppercase leading-none font-sans flex items-baseline gap-2 text-[#1A1A1A]">
                CodeMind AI <span className="text-xs bg-[#1A1A1A] text-white font-bold px-2 py-0.5 rounded-none uppercase tracking-widest font-mono">v1.1</span>
              </h1>
            </div>
          </div>

          {/* Codebase statistics metric chips styled in clean press paper blocks */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            {files.length > 0 && (
              <>
                <div className="bg-[#F1F0E8] border border-[#1A1A1A] py-1.5 px-3 rounded-none text-[10px] text-[#1A1A1A] font-bold uppercase tracking-wider flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-[#1A1A1A]" />
                  <span>Files: <strong>{files.length}</strong></span>
                </div>
                <div className="bg-[#F1F0E8] border border-[#1A1A1A] py-1.5 px-3 rounded-none text-[10px] text-[#1A1A1A] font-bold uppercase tracking-wider flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-[#FF4D00]" />
                  <span>LOC: <strong>{totalLines}</strong></span>
                </div>
                <div className="bg-[#F1F0E8] border border-[#1A1A1A] py-1.5 px-3 rounded-none text-[10px] text-[#1A1A1A] font-bold uppercase tracking-wider flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-500" />
                  <span>Size: <strong>{(totalBytes / 1024).toFixed(1)} KB</strong></span>
                </div>
              </>
            )}

            <button
              onClick={loadPresetDemo}
              id="reload-demo-preset-btn"
              className="py-1.5 px-3 bg-white hover:bg-[#F1F0E8] border-2 border-[#1A1A1A] text-[10px] font-bold text-[#1A1A1A] uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer rounded-none"
              title="Reset workspace with buggy demo task solver"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#1A1A1A]" /> Reset Demo Repo
            </button>
          </div>
        </div>
      </header>

      {/* Main Body with double thick borders and cream newspaper colors */}
      <main id="codemind-body-section" className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 flex flex-col space-y-6">
        {/* Error Notification Banner */}
        {errorText && (
          <div id="global-error-banner" className="bg-red-50 border-2 border-[#1A1A1A] text-[#1A1A1A] p-4 text-xs text-left flex items-start gap-3 relative">
            <div className="absolute top-0 left-0 bg-red-600 text-white text-[8px] font-bold uppercase px-1">ALERT</div>
            <span className="text-lg">⚠️</span>
            <div className="space-y-1">
              <h5 className="font-bold uppercase tracking-wider text-xs">Analysis Pipeline Fault</h5>
              <p className="font-serif italic text-xs leading-relaxed text-slate-700">{errorText}</p>
            </div>
          </div>
        )}

        {/* Global Navigation Tabs Row (Clean Editorial Layout) */}
        <div id="codemind-navigation-tabs" className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between border-b-2 border-[#1A1A1A] gap-2 shrink-0">
          <div className="flex flex-wrap">
            {/* Workspace Tab */}
            <button
              onClick={() => setActiveTab("workspace")}
              id="tab-nav-workspace"
              className={`flex items-center gap-2 py-3 px-4 text-xs font-bold uppercase tracking-wider transition-all relative cursor-pointer border-r border-[#1A1A1A] ${
                activeTab === "workspace"
                  ? "text-[#1A1A1A] bg-[#F1F0E8] border-t-2 border-[#1A1A1A] -mb-[2px] pb-[14px]"
                  : "text-[#1A1A1A]/60 hover:text-[#1A1A1A] hover:bg-neutral-200/50"
              }`}
            >
              <Files className="w-4 h-4 shrink-0" /> Workspace
              <span className="ml-1 text-[9px] bg-[#1A1A1A] text-white px-1.5 py-0.2 font-mono">
                {files.length}
              </span>
            </button>

            {/* Structure and flow Tab */}
            <button
              onClick={() => setActiveTab("structure")}
              id="tab-nav-structure"
              className={`flex items-center gap-2 py-3 px-4 text-xs font-bold uppercase tracking-wider transition-all relative cursor-pointer border-r border-[#1A1A1A] ${
                activeTab === "structure"
                  ? "text-[#1A1A1A] bg-[#F1F0E8] border-t-2 border-[#1A1A1A] -mb-[2px] pb-[14px]"
                  : "text-[#1A1A1A]/60 hover:text-[#1A1A1A] hover:bg-neutral-200/50"
              }`}
            >
              <Layers className="w-4 h-4 shrink-0" /> 02 — Struct & Flow
              {analysisResult && (
                <span className="w-2 h-2 rounded-full bg-[#FF4D00] ml-1" />
              )}
            </button>

            {/* Code Review Tab */}
            <button
              onClick={() => setActiveTab("review")}
              id="tab-nav-review"
              className={`flex items-center gap-2 py-3 px-4 text-xs font-bold uppercase tracking-wider transition-all relative cursor-pointer border-r border-[#1A1A1A] ${
                activeTab === "review"
                  ? "text-[#1A1A1A] bg-[#F1F0E8] border-t-2 border-[#1A1A1A] -mb-[2px] pb-[14px]"
                  : "text-[#1A1A1A]/60 hover:text-[#1A1A1A] hover:bg-neutral-200/50"
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" /> 03 — Audit
              {analysisResult && (
                <span className="ml-1.5 text-[9px] font-mono bg-[#FF4D00] text-white px-1.5 py-0.2 font-black">
                  {analysisResult.codeReview.bugs.length + analysisResult.codeReview.inefficiencies.length}
                </span>
              )}
            </button>

            {/* Optimizations Tab */}
            <button
              onClick={() => setActiveTab("optimizations")}
              id="tab-nav-optimizations"
              className={`flex items-center gap-2 py-3 px-4 text-xs font-bold uppercase tracking-wider transition-all relative cursor-pointer border-r border-[#1A1A1A] ${
                activeTab === "optimizations"
                  ? "text-[#1A1A1A] bg-[#F1F0E8] border-t-2 border-[#1A1A1A] -mb-[2px] pb-[14px]"
                  : "text-[#1A1A1A]/60 hover:text-[#1A1A1A] hover:bg-neutral-200/50"
              }`}
            >
              <Zap className="w-4 h-4 shrink-0" /> 04 — Optimize
              {analysisResult && (
                <span className="ml-1.5 text-[9px] font-mono bg-blue-600 text-white px-1.5 py-0.2 font-black">
                  {analysisResult.optimizations.length}
                </span>
              )}
            </button>

            {/* NL assistant Tab */}
            <button
              onClick={() => setActiveTab("chat")}
              id="tab-nav-chat"
              className={`flex items-center gap-2 py-3 px-4 text-xs font-bold uppercase tracking-wider transition-all relative cursor-pointer ${
                activeTab === "chat"
                  ? "text-[#1A1A1A] bg-[#F1F0E8] border-t-2 border-[#1A1A1A] -mb-[2px] pb-[14px]"
                  : "text-[#1A1A1A]/60 hover:text-[#1A1A1A] hover:bg-neutral-200/50"
              }`}
            >
              <MessageSquare className="w-4 h-4 shrink-0" /> 05 — Prompt Lab
              {chatHistory.length > 0 && (
                <span className="ml-1 text-[9px] bg-[#1A1A1A] text-white px-1.5 py-0.2 font-mono">
                  {chatHistory.length}
                </span>
              )}
            </button>
          </div>

          {/* Active status indicator item */}
          <div className="text-[9px] text-[#1A1A1A]/60 font-mono uppercase tracking-widest font-black py-2 px-3 flex items-center gap-1.5">
            {analysisResult ? (
              <>
                <span className="w-2 h-2 rounded-full bg-[#FF4D00]" />
                <span>CODELINE VERIFIED // STYLES ONLINE</span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-slate-400" />
                <span>LOADED SESSIONS // AWAITING EVAL</span>
              </>
            )}
          </div>
        </div>

        {/* Global Main Switchable Views Container */}
        <div id="tab-content-container" className="flex-1 w-full">
          {activeTab === "workspace" && (
            <div className="space-y-6">
              {/* Setup Instruction Alert if empty */}
              {files.length === 0 && (
                <div className="bg-white border-2 border-[#1A1A1A] p-8 text-center max-w-xl mx-auto space-y-4">
                  <Database className="w-12 h-12 text-[#1A1A1A] mx-auto" />
                  <h4 className="font-serif italic text-lg font-bold text-[#1A1A1A]">No active workspace files discovered</h4>
                  <p className="text-xs leading-relaxed text-slate-600">
                    Load our preset Task Runner demo to evaluate system features or upload your personal code directory.
                  </p>
                  <button
                    onClick={loadPresetDemo}
                    className="py-2.5 px-6 bg-[#1A1A1A] text-white font-bold text-xs uppercase tracking-wider hover:bg-[#FF4D00] transition-colors cursor-pointer rounded-none"
                  >
                    Load Task solver Demo
                  </button>
                </div>
              )}

              {/* Core File Workspace */}
              {files.length > 0 && (
                <FileWorkspace
                  files={files}
                  onFilesChanged={(updated) => setFiles(updated)}
                  selectedFilePath={selectedFilePath}
                  onSelectFile={(path) => setSelectedFilePath(path)}
                  onAnalyze={handleAnalyzeCodebase}
                  isAnalyzing={isAnalyzing}
                />
              )}
            </div>
          )}

          {activeTab === "structure" && (
            <AnalysisDashboard overview={analysisResult ? analysisResult.overview : null} />
          )}

          {activeTab === "review" && (
            <ReviewDashboard review={analysisResult ? analysisResult.codeReview : null} />
          )}

          {activeTab === "optimizations" && (
            <OptimizationsDashboard optimizations={analysisResult ? analysisResult.optimizations : null} />
          )}

          {activeTab === "chat" && (
            <ProgrammingAssistant
              files={files}
              onSubmitChat={handleSendMessage}
              chatHistory={chatHistory}
              onClearHistory={handleClearChatHistory}
              isChatLoading={isChatLoading}
            />
          )}
        </div>
      </main>

      {/* Footer credits panel styled like public newspaper margins */}
      <footer id="codemind-app-footer" className="bg-white py-6 px-6 border-t-2 border-[#1A1A1A] shrink-0 text-center text-slate-500 text-[10px]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 font-mono font-bold uppercase tracking-wider">
          <div className="text-[#1A1A1A]">
            Powered by <strong className="text-[#FF4D00]">Gemini 3.5 Flash</strong> & React Core Engine // 2026 Sandbox
          </div>
          <div className="text-slate-400">
            FASTAPI // OAUTH OK // PRIVACY ASSURED // PORT 3000
          </div>
        </div>
      </footer>
    </div>
  );
}
