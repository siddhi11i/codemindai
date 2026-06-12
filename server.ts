import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Enable JSON parsing with large limits to handle multi-file code uploads
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize GenAI client with standard proxy headers
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// API health endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Helper: Format files list into a descriptive text context for the LLM
function formatCodebaseContext(files: { path: string; content: string }[]) {
  if (!files || files.length === 0) {
    return "No code files uploaded yet.";
  }

  let codeText = "The user has uploaded the following files from their codebase:\n\n";
  files.forEach((file) => {
    codeText += `--- File: ${file.path} ---\n`;
    // Chunk or limit code contents if extreme to keep it within safe processing limits
    const safeContent = file.content.length > 30000 
      ? file.content.substring(0, 30000) + "\n\n[... Truncated for length ...]\n"
      : file.content;
    codeText += `${safeContent}\n\n`;
  });
  return codeText;
}

// 1. Core Codebase Analysis Endpoint - Analyzes structure, flow, rules, optimizations
app.post("/api/analyze", async (req, res) => {
  try {
    const { files } = req.body;

    if (!files || !Array.isArray(files) || files.length === 0) {
      return res.status(400).json({ error: "Please upload at least one code file." });
    }

    const codebaseContext = formatCodebaseContext(files);

    const prompt = `
Generate a comprehensive code mind map, structure, runtime execution flow review, code quality audit, and logical optimizations according to the user's uploaded codebase context.
Conduct deep LLM reasoning. Evaluate code structure, file relationships, execution flows, potential runtime or logical bugs, edge cases, inefficiencies, smells, and suggest clean-code block optimizations.

Codebase context:
${codebaseContext}
`;

    // We use gemini-3.5-flash as the fast, high-quality, free model supporting responseSchema
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are CodeMind AI, an elite software engineering architect, tech lead, and principal code reviewer. Analyze uploaded codebases meticulously.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overview: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING, description: "A high-level human-readable description of what this code does and how it works." },
                executionFlow: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Step-by-step timeline of how the program starts, operates, processes data, and terminates."
                },
                moduleRelationships: { type: Type.STRING, description: "Explanation of how components, functions, or files communicate or import one another." },
                responsibilities: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      fileOrModule: { type: Type.STRING, description: "The name of the file, module, or major function." },
                      purpose: { type: Type.STRING, description: "The specific responsibility or role this module plays in the codebase." }
                    },
                    required: ["fileOrModule", "purpose"]
                  }
                }
              },
              required: ["summary", "executionFlow", "moduleRelationships", "responsibilities"]
            },
            codeReview: {
              type: Type.OBJECT,
              properties: {
                healthScore: { type: Type.INTEGER, description: "An overall codebase health score out of 100." },
                bugs: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      severity: { type: Type.STRING, description: "low, medium, or high" },
                      location: { type: Type.STRING, description: "File path and line numbers or function name" },
                      issue: { type: Type.STRING, description: "The bug explanation (logical, reference, memory leak, race condition, etc.)" },
                      remediation: { type: Type.STRING, description: "How to fix the bug clearly" }
                    },
                    required: ["severity", "location", "issue", "remediation"]
                  },
                  description: "Syntactic, logical, or runtime software errors detected."
                },
                inefficiencies: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      impact: { type: Type.STRING, description: "low, medium, or high" },
                      location: { type: Type.STRING },
                      description: { type: Type.STRING },
                      recommendation: { type: Type.STRING }
                    },
                    required: ["impact", "location", "description", "recommendation"]
                  },
                  description: "Performance bottlenecks, duplicate iterations, or heavy operations."
                },
                codeSmells: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING, description: "E.g., Bad naming, Long component, nesting, tight-coupling." },
                      location: { type: Type.STRING },
                      description: { type: Type.STRING }
                    },
                    required: ["name", "location", "description"]
                  }
                },
                edgeCases: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      description: { type: Type.STRING },
                      trigger: { type: Type.STRING, description: "What circumstances cause this edge case to fail" },
                      prevention: { type: Type.STRING }
                    },
                    required: ["description", "trigger", "prevention"]
                  }
                }
              },
              required: ["healthScore", "bugs", "inefficiencies", "codeSmells", "edgeCases"]
            },
            optimizations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "E.g., Memoization optimization, Vectorized execution, Simplified logic" },
                  location: { type: Type.STRING },
                  originalCode: { type: Type.STRING, description: "The segment/snippet of original source code that can be optimized." },
                  improvedCode: { type: Type.STRING, description: "The polished, modern, optimized replacement snippet." },
                  explanation: { type: Type.STRING, description: "Explanation of why this improvement is beneficial and how it operates." },
                  impact: { type: Type.STRING, description: "E.g., +30% render performance, O(N log N) from O(N^2), cleaner separation of concerns" }
                },
                required: ["title", "location", "originalCode", "improvedCode", "explanation", "impact"]
              }
            }
          },
          required: ["overview", "codeReview", "optimizations"]
        }
      }
    });

    const outputText = response.text;
    if (!outputText) {
      throw new Error("Empty response received from the coding model.");
    }

    const parsedLogs = JSON.parse(outputText);
    res.json(parsedLogs);
  } catch (error: any) {
    console.error("Analysis Error:", error);
    res.status(500).json({ error: error.message || "Failed to analyze codebase records." });
  }
});

// 2. Interactive Natural Language Assistant Call
app.post("/api/chat", async (req, res) => {
  try {
    const { files, message, history } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Empty prompt or message received." });
    }

    const codebaseContext = formatCodebaseContext(files);

    const systemInstruction = `You are the CodeMind AI Assistant, a friendly and elite programming consultant. 
You answer any development, bug-hunting, architectural, or debugging queries about the uploaded files.
Refer directly to files by name, pinpoint line numbers when possible, and write clear, beautiful, commented code blocks for explanations.

Use the following uploaded codebase files for strict contextual awareness:
${codebaseContext}

When answering, maintain a highly logical and supportive tone. Present code solutions inside descriptive Markdown code block panels.`;

    // Use chats API or simple generateContent to handle user queries
    const chatConfigMessages = [];

    // Synthesize session history if provided
    if (history && Array.isArray(history)) {
      history.forEach((msg: any) => {
        chatConfigMessages.push({
          role: msg.role === "assistant" ? "model" : "user",
          parts: [{ text: msg.content }],
        });
      });
    }

    // Append current message
    chatConfigMessages.push({
      role: "user",
      parts: [{ text: message }],
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: chatConfigMessages,
      config: {
        systemInstruction,
      }
    });

    res.json({ reply: response.text });
  } catch (error: any) {
    console.error("Chat Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate programming chat assistance." });
  }
});

// Integration of Vite middleware for serving frontend SPA
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CodeMind AI Server listening at http://localhost:${PORT}`);
  });
}

startServer();
