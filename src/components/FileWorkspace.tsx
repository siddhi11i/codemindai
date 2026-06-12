import React, { useState, useRef } from "react";
import Editor from "@monaco-editor/react";
import { FolderOpen, FileCode, Upload, Trash2, Search, Sparkles, Code2, AlertCircle } from "lucide-react";
import { AnalyzedFile } from "../types";

interface FileWorkspaceProps {
  files: AnalyzedFile[];
  onFilesChanged: (files: AnalyzedFile[]) => void;
  selectedFilePath: string | null;
  onSelectFile: (path: string | null) => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
}

export default function FileWorkspace({
  files,
  onFilesChanged,
  selectedFilePath,
  onSelectFile,
  onAnalyze,
  isAnalyzing,
}: FileWorkspaceProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const selectedFile = files.find((f) => f.path === selectedFilePath) || null;

  // Promise-based FileReader parser for directories and files
  const readUploadedFiles = async (fileList: FileList): Promise<AnalyzedFile[]> => {
    const promises = Array.from(fileList).map((file) => {
      return new Promise<AnalyzedFile | null>((resolve) => {
        const filePath = file.webkitRelativePath || file.name;

        // Skip massive build or cache outputs
        if (
          filePath.includes("node_modules/") ||
          filePath.includes(".git/") ||
          filePath.includes("dist/") ||
          filePath.includes(".next/") ||
          filePath.includes("__pycache__/") ||
          filePath.includes(".vscode/")
        ) {
          resolve(null);
          return;
        }

        // Basic verification for text-based development files
        const isText =
          file.type.startsWith("text/") ||
          /\.(ts|tsx|js|jsx|json|html|css|py|cpp|c|h|java|cs|sh|md|yaml|yml|xml|sql|ini|conf|env|txt)$/i.test(filePath);

        if (!isText || file.size > 2 * 1024 * 1024) {
          // Skip non-code/binary or files larger than 2MB
          resolve(null);
          return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
          resolve({
            path: filePath,
            content: (e.target?.result as string) || "",
            size: file.size,
          });
        };
        reader.onerror = () => resolve(null);
        reader.readAsText(file);
      });
    });

    const parsed = await Promise.all(promises);
    return parsed.filter((f): f is AnalyzedFile => f !== null);
  };

  const handleFilesLoad = async (loadedList: FileList) => {
    setErrorMessage(null);
    if (!loadedList || loadedList.length === 0) return;

    try {
      const parsedFiles = await readUploadedFiles(loadedList);
      if (parsedFiles.length === 0) {
        setErrorMessage("No valid text-based development files found. (Binary files or files > 2MB are skipped)");
        return;
      }

      // Merge with existing files based on path
      const mergedMap = new Map<string, AnalyzedFile>();
      files.forEach((f) => mergedMap.set(f.path, f));
      parsedFiles.forEach((f) => mergedMap.set(f.path, f));

      const updated = Array.from(mergedMap.values());
      onFilesChanged(updated);

      if (parsedFiles.length > 0 && !selectedFilePath) {
        onSelectFile(parsedFiles[0].path);
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("Error reading files. Please try again.");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFilesLoad(e.target.files);
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    setErrorMessage(null);
    if (e.dataTransfer.files) {
      handleFilesLoad(e.dataTransfer.files);
    }
  };

  const removeFile = (pathToRemove: string) => {
    const updated = files.filter((f) => f.path !== pathToRemove);
    onFilesChanged(updated);
    if (selectedFilePath === pathToRemove) {
      onSelectFile(updated.length > 0 ? updated[0].path : null);
    }
  };

  const clearAllFiles = () => {
    onFilesChanged([]);
    onSelectFile(null);
    setErrorMessage(null);
  };

  // Live editing support inside Monaco Editor
  const handleEditorChange = (value: string | undefined) => {
    if (!selectedFilePath || value === undefined) return;
    const updated = files.map((f) => {
      if (f.path === selectedFilePath) {
        return { ...f, content: value, size: value.length };
      }
      return f;
    });
    onFilesChanged(updated);
  };

  // Deduce language for Monaco highlight
  const getEditorLanguage = (filePath: string) => {
    const ext = filePath.split(".").pop()?.toLowerCase();
    switch (ext) {
      case "js":
      case "jsx":
        return "javascript";
      case "ts":
      case "tsx":
        return "typescript";
      case "py":
        return "python";
      case "cpp":
      case "cc":
      case "h":
        return "cpp";
      case "c":
        return "c";
      case "cs":
        return "csharp";
      case "java":
        return "java";
      case "html":
        return "html";
      case "css":
        return "css";
      case "json":
        return "json";
      case "sql":
        return "sql";
      case "sh":
        return "shell";
      case "md":
        return "markdown";
      case "yaml":
      case "yml":
        return "yaml";
      default:
        return "plaintext";
    }
  };

  const filteredFiles = files.filter((f) =>
    f.path.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div id="file-workspace-root" className="grid grid-cols-1 lg:grid-cols-4 bg-white text-[#1A1A1A] border-2 border-[#1A1A1A] overflow-hidden shadow-none min-h-[600px] rounded-none">
      {/* Sidebar: File Upload & List */}
      <div id="file-sidebar-section" className="lg:col-span-1 border-r-2 border-[#1A1A1A] flex flex-col p-4 bg-[#F1F0E8] h-full max-h-[680px]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-[#1A1A1A]" />
            <h3 className="font-bold uppercase tracking-widest text-[#1A1A1A] text-xs">01 — Directories</h3>
          </div>
          {files.length > 0 && (
            <button
              onClick={clearAllFiles}
              id="clear-all-btn"
              className="text-[#1A1A1A]/60 hover:text-red-600 transition-colors text-xs font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
              title="Clear all uploaded workspace files"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear
            </button>
          )}
        </div>

        {/* Upload Buttons Row */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <button
            onClick={() => fileInputRef.current?.click()}
            id="upload-files-trigger"
            className="flex items-center justify-center gap-1.5 py-2 px-3 bg-[#1A1A1A] text-white hover:bg-[#FF4D00] active:bg-[#1A1A1A] rounded-none text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-none"
          >
            <FileCode className="w-4 h-4 text-white" /> Files
          </button>
          <button
            onClick={() => folderInputRef.current?.click()}
            id="upload-folder-trigger"
            className="flex items-center justify-center gap-1.5 py-2 px-3 bg-[#1A1A1A] text-white hover:bg-[#FF4D00] active:bg-[#1A1A1A] rounded-none text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-none"
          >
            <FolderOpen className="w-4 h-4 text-white" /> Folder
          </button>
        </div>

        {/* Hidden Form Inputs */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          multiple
          id="hidden-file-input"
          className="hidden"
          accept=".ts,.tsx,.js,.jsx,.json,.py,.java,.cpp,.h,.cs,.html,.css,.md,.sh,.yaml,.yml,.sql,.txt"
        />
        <input
          type="file"
          ref={folderInputRef}
          onChange={handleFileChange}
          id="hidden-folder-input"
          className="hidden"
          webkitdirectory=""
          directory=""
          multiple
        />

        {/* Drag and Drop Zone */}
        {files.length === 0 && (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            id="drag-drop-container"
            className={`border-2 border-dashed rounded-none p-5 text-center flex flex-col items-center justify-center flex-1 transition-all min-h-[220px] ${
              isDragOver
                ? "border-[#FF4D00] bg-white shadow-none"
                : "border-[#1A1A1A] bg-white hover:bg-[#F8F7F2]"
            }`}
          >
            <Upload className={`w-10 h-10 mb-3 ${isDragOver ? "text-[#FF4D00] scale-110" : "text-[#1A1A1A]"} transition-all`} />
            <p className="text-xs uppercase font-black text-[#1A1A1A] mb-1">Drag Codebase Here</p>
            <p className="font-serif italic text-xs text-[#1A1A1A]/60 mb-3">Upload files or an entire folder repository</p>
            <span className="text-[10px] text-white bg-[#1A1A1A] px-2.5 py-1 uppercase tracking-widest font-mono">
              Limit: 2MB per file
            </span>
          </div>
        )}

        {/* Error Indicators */}
        {errorMessage && (
          <div id="upload-error-banner" className="bg-red-50 border border-red-500 text-red-700 px-3 py-2 text-[11px] mb-3 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Existing Files Directory List */}
        {files.length > 0 && (
          <div className="flex flex-col flex-1 h-0">
            {/* Search Files */}
            <div className="relative mb-3 shrink-0">
              <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-[#1A1A1A]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search files..."
                id="search-files-input"
                className="w-full bg-white text-[#1A1A1A] text-xs pl-8 pr-3 py-2 rounded-none border border-[#1A1A1A] focus:outline-none focus:border-[#FF4D00] focus:ring-1 focus:ring-[#FF4D00] placeholder-[#1A1A1A]/40 transition-all font-sans"
              />
            </div>

            {/* Scrollable File Items */}
            <div id="file-directory-items" className="flex-1 overflow-y-auto space-y-1 pr-1">
              {filteredFiles.map((file) => {
                const isSelected = file.path === selectedFilePath;
                const pathParts = file.path.split("/");
                const fileName = pathParts.pop();
                const folderPath = pathParts.join("/");

                return (
                  <div
                    key={file.path}
                    id={`file-item-${file.path.replace(/[^a-zA-Z0-9]/g, "-")}`}
                    onClick={() => onSelectFile(file.path)}
                    className={`flex items-center justify-between p-2 cursor-pointer transition-all border ${
                      isSelected
                        ? "bg-[#1A1A1A] text-white border-[#1A1A1A]"
                        : "bg-white hover:bg-[#F8F7F2] text-[#1A1A1A] border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1 pr-2">
                      <Code2 className={`w-3.5 h-3.5 shrink-0 ${isSelected ? "text-[#FF4D00]" : "text-[#1A1A1A]/60"}`} />
                      <div className="text-left truncate">
                        <div className={`text-xs font-mono font-medium truncate ${isSelected ? "text-white" : "text-[#1A1A1A]"}`}>
                          {fileName}
                        </div>
                        {folderPath && (
                          <div className={`text-[9px] font-mono truncate ${isSelected ? "text-white/60" : "text-[#1A1A1A]/40"}`}>
                            {folderPath}
                          </div>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFile(file.path);
                      }}
                      id={`delete-file-btn-${file.path.replace(/[^a-zA-Z0-9]/g, "-")}`}
                      className={`p-1 transition-colors cursor-pointer shrink-0 ${
                        isSelected ? "text-white/60 hover:text-[#FF4D00]" : "text-[#1A1A1A]/40 hover:text-red-600"
                      }`}
                      title="Remove file"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}

              {filteredFiles.length === 0 && (
                <div className="text-center py-6 text-[#1A1A1A]/40 text-xs font-serif italic">
                  No matching files.
                </div>
              )}
            </div>

            {/* Analyze Action Panel */}
            <div id="trigger-analysis-panel" className="pt-3 border-t border-[#1A1A1A]/20 shrink-0 mt-2">
              <button
                onClick={onAnalyze}
                disabled={isAnalyzing}
                id="main-run-analysis-btn"
                className={`w-full py-3 px-4 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer transition-all duration-150 rounded-none border-2 border-[#1A1A1A] ${
                  isAnalyzing
                    ? "bg-[#F1F0E8] text-[#1A1A1A]/40 cursor-not-allowed border-[#1A1A1A]/40"
                    : "bg-[#FF4D00] text-white hover:bg-[#1A1A1A] hover:text-white"
                }`}
              >
                <Sparkles className={`w-4 h-4 ${isAnalyzing ? "animate-spin" : ""}`} />
                {isAnalyzing ? "Analyzing repository..." : "Trigger AI Mind Analysis"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Editor Content Area */}
      <div id="editor-display-area" className="lg:col-span-3 flex flex-col bg-white h-full min-h-[480px]">
        {selectedFile ? (
          <div className="flex flex-col flex-1">
            <div id="editor-header" className="flex items-center justify-between px-4 py-3 border-b-2 border-[#1A1A1A] bg-[#F1F0E8]/50 shrink-0">
              <div className="flex items-center gap-2">
                <FileCode className="text-[#1A1A1A] w-4 h-4" />
                <span className="font-mono text-xs font-bold text-[#1A1A1A]">{selectedFile.path}</span>
                <span className="text-[9px] text-white bg-[#1A1A1A] font-bold font-mono px-1.5 py-0.5 whitespace-nowrap">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </span>
              </div>
              <div className="text-[9px] text-[#1A1A1A]/60 uppercase tracking-wider font-mono font-bold flex items-center gap-1.5">
                <span className="inline-block w-2.5 h-2.5 bg-blue-500 rounded-none" />
                Live Editor Active
              </div>
            </div>

            {/* Monaco Editor Wrapper (Styled light paper context) */}
            <div className="flex-1 w-full min-h-[400px] h-[520px] border-b border-[#1A1A1A]/10">
              <Editor
                height="100%"
                theme="light"
                path={selectedFile.path}
                language={getEditorLanguage(selectedFile.path)}
                value={selectedFile.content}
                onChange={handleEditorChange}
                options={{
                  fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                  fontSize: 13,
                  lineHeight: 20,
                  minimap: { enabled: true },
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  scrollbar: {
                    vertical: "visible",
                    horizontal: "visible",
                    verticalScrollbarSize: 8,
                    horizontalScrollbarSize: 8,
                  },
                  padding: { top: 12, bottom: 12 },
                  folding: true,
                  lineNumbers: "on",
                }}
              />
            </div>
          </div>
        ) : (
          <div id="editor-empty-state" className="flex flex-col items-center justify-center flex-1 p-8 text-center text-[#1A1A1A]/40 max-w-md mx-auto h-full">
            <div className="border-2 border-[#1A1A1A] w-16 h-16 flex items-center justify-center mb-4 text-[#1A1A1A]">
              <Code2 className="w-8 h-8" />
            </div>
            <h4 className="font-serif italic text-lg font-bold text-[#1A1A1A] mb-1">Awaiting Code Selection</h4>
            <p className="text-xs text-slate-600 mb-6 font-sans">
              Populate files using the directory pane, then check real-time tokens, structures, and semantic optimization states here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
