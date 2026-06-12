export interface AnalyzedFile {
  path: string;
  content: string;
  size: number;
}

export interface Bug {
  severity: "low" | "medium" | "high";
  location: string;
  issue: string;
  remediation: string;
}

export interface Inefficiency {
  impact: "low" | "medium" | "high";
  location: string;
  description: string;
  recommendation: string;
}

export interface CodeSmell {
  name: string;
  location: string;
  description: string;
}

export interface EdgeCase {
  description: string;
  trigger: string;
  prevention: string;
}

export interface ModuleResponsibility {
  fileOrModule: string;
  purpose: string;
}

export interface Overview {
  summary: string;
  executionFlow: string[];
  moduleRelationships: string;
  responsibilities: ModuleResponsibility[];
}

export interface CodeReview {
  healthScore: number;
  bugs: Bug[];
  inefficiencies: Inefficiency[];
  codeSmells: CodeSmell[];
  edgeCases: EdgeCase[];
}

export interface Optimization {
  title: string;
  location: string;
  originalCode: string;
  improvedCode: string;
  explanation: string;
  impact: string;
}

export interface CodebaseAnalysis {
  overview: Overview;
  codeReview: CodeReview;
  optimizations: Optimization[];
}

export interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  timestamp: string;
}
