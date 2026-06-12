import React, { useState, useRef, useEffect } from "react";
import { Send, Terminal, Sparkles, MessageSquare, Trash2, Cpu } from "lucide-react";
import { ChatMessage, AnalyzedFile } from "../types";

interface ProgrammingAssistantProps {
  files: AnalyzedFile[];
  onSubmitChat: (message: string) => Promise<string>;
  chatHistory: ChatMessage[];
  onClearHistory: () => void;
  isChatLoading: boolean;
}

export default function ProgrammingAssistant({
  files,
  onSubmitChat,
  chatHistory,
  onClearHistory,
  isChatLoading,
}: ProgrammingAssistantProps) {
  const [userInput, setUserInput] = useState("");
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Prepopulated quick actions
  const PRE_QUESTIONS = [
    { label: "What is the entry point flow?", value: "Based on the uploaded codebase, what is the entry point file and how does execution start?" },
    { label: "Suggest structural unit tests", value: "Can you draft detailed, clean Jest/Vitest unit tests for the primary module of this codebase?" },
    { label: "Where are bottlenecks?", value: "Suggest performance enhancements. Tell me why this code might be slow and how to speed it up." },
    { label: "Trace file dependencies", value: "How do modules imported across files relate to each other here? Draft a dependency overview." },
  ];

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isChatLoading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isChatLoading) return;
    setUserInput("");
    await onSubmitChat(textToSend);
  };

  const onFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend(userInput);
  };

  return (
    <div id="programming-assistant-root" className="grid grid-cols-1 lg:grid-cols-4 bg-white border-2 border-[#1A1A1A] rounded-none p-0 overflow-hidden shadow-none h-[580px]">
      {/* Sidebar - Prompts & Guidelines */}
      <div id="chat-assistance-sidebar" className="lg:col-span-1 border-r-2 border-[#1A1A1A] p-4 flex flex-col justify-between bg-[#F1F0E8] h-full">
        <div>
          <div className="flex items-center gap-2 mb-3 shrink-0">
            <MessageSquare className="text-[#1A1A1A] w-4 h-4" />
            <h4 className="text-xs font-bold font-mono uppercase tracking-widest text-[#1A1A1A]">05.1 — Query Assistant</h4>
          </div>
          <p className="text-[11px] text-[#1A1A1A]/70 leading-relaxed mb-4 font-serif italic">
            Integrates secure server-side insights. Ask specific definitions on file loops, import couplings, or performance remediation guidelines below.
          </p>

          {/* Quick interactive questions */}
          <div className="space-y-2">
            <span className="text-[9px] font-mono font-bold uppercase text-[#1A1A1A]/80 block tracking-wider">05.2 — Direct Context Actions</span>
            <div id="quick-action-prompts-list" className="space-y-2 overflow-y-auto max-h-[280px]">
              {PRE_QUESTIONS.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(q.value)}
                  disabled={isChatLoading || files.length === 0}
                  className="w-full text-left p-2.5 bg-white hover:bg-[#F1F0E8] hover:text-[#1A1A1A] text-[11px] text-[#1A1A1A] font-medium border border-[#1A1A1A] rounded-none leading-normal cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Clear context button */}
        {chatHistory.length > 0 && (
          <button
            onClick={onClearHistory}
            id="clear-chat-history-btn"
            className="w-full border border-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white text-[#1A1A1A] py-1.5 px-3 rounded-none text-[10px] uppercase font-bold tracking-widest text-center flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear History
          </button>
        )}
      </div>

      {/* Main Chat Conversation box */}
      <div id="chat-conversation-area" className="lg:col-span-3 flex flex-col h-full bg-[#F8F7F2] overflow-hidden">
        {/* Chat History Header */}
        <div className="px-4 py-3 bg-[#F1F0E8]/70 border-b-2 border-[#1A1A1A] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 text-xs text-[#1A1A1A]">
            <Terminal className="w-4 h-4 text-[#FF4D00]" />
            <span className="font-mono font-bold uppercase tracking-wider text-[10px]">Active LLM Workspace Session</span>
          </div>
          <span className="text-[10px] text-[#1A1A1A]/60 font-mono font-bold uppercase tracking-wider">
            {files.length} Modules Online
          </span>
        </div>

        {/* Messages List Area */}
        <div id="chat-messages-container" className="flex-1 p-4 overflow-y-auto space-y-4">
          {chatHistory.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-6 text-[#1A1A1A]/40 max-w-sm mx-auto">
              <Cpu className="w-10 h-10 text-[#1A1A1A] mb-3" />
              <h5 className="font-serif italic font-bold text-[#1A1A1A] mb-1 text-sm">Awaiting Dialog</h5>
              <p className="text-[11px] text-[#1A1A1A]/70 font-sans font-normal leading-relaxed">
                {files.length > 0
                  ? "Repository mapping is persistent. Transmit custom chat queries or select one of the contextual actions in the left sidebar."
                  : "Please upload your source codebase workspace to compile the interactive assistant thread."}
              </p>
            </div>
          ) : (
            chatHistory.map((msg) => {
              const isAssistant = msg.sender === "assistant";
              return (
                <div
                  key={msg.id}
                  id={`chat-msg-${msg.id}`}
                  className={`flex ${isAssistant ? "justify-start" : "justify-end"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-none p-4 ${
                      isAssistant
                        ? "bg-white border border-[#1A1A1A] text-[#1A1A1A] font-sans text-xs font-normal"
                        : "bg-[#1A1A1A] text-white font-sans text-xs font-medium"
                    }`}
                  >
                    {/* Message Head Indicator */}
                    <div className={`flex items-center gap-1.5 mb-1.5 shrink-0 text-[9px] font-mono tracking-wider font-bold uppercase ${isAssistant ? "text-[#FF4D00]" : "text-white/60"}`}>
                      {isAssistant ? (
                        <>
                          <Sparkles className="w-3.5 h-3.5 text-[#FF4D00] fill-[#FF4D00] shrink-0" />
                          <span>CodeMind Assistant</span>
                        </>
                      ) : (
                        <span>Developer Prompt</span>
                      )}
                    </div>

                    <div className="leading-relaxed font-sans font-normal whitespace-pre-wrap select-text break-words">
                      {msg.text}
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {/* Typing Indicator loader */}
          {isChatLoading && (
            <div className="flex justify-start">
              <div className="bg-white border border-[#1A1A1A] rounded-none p-4 max-w-xs flex items-center gap-2">
                <div className="flex items-center gap-1.5 text-[9px] font-bold font-mono text-[#FF4D00] animate-pulse uppercase tracking-wider">
                  <Sparkles className="w-3 h-3 text-[#FF4D00] fill-[#FF4D00] animate-spin shrink-0" />
                  CodeMind is formulating...
                </div>
              </div>
            </div>
          )}
          <div ref={chatBottomRef} />
        </div>

        {/* Interactive Prompt Inputs Bar */}
        <form onSubmit={onFormSubmit} id="chat-form" className="p-3 border-t-2 border-[#1A1A1A] bg-[#F1F0E8] flex gap-2 shrink-0">
          <input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            disabled={isChatLoading || files.length === 0}
            placeholder={
              files.length === 0
                ? "Upload or drag codebase files first..."
                : "Ask CodeMind AI (e.g. explain error structures, list imports)..."
            }
            id="chat-input-text"
            className="flex-1 bg-white text-[#1A1A1A] text-xs px-4 py-2.5 rounded-none border border-[#1A1A1A] focus:outline-none focus:border-[#FF4D00] placeholder-[#1A1A1A]/40 font-mono disabled:opacity-40 disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            id="chat-send-btn"
            disabled={isChatLoading || !userInput.trim() || files.length === 0}
            className="bg-[#FF4D00] hover:bg-[#1A1A1A] text-white p-2.5 rounded-none flex items-center justify-center border border-[#1A1A1A] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
