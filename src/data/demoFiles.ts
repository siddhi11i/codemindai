import { AnalyzedFile } from "../types";

export const DEMO_FILES: AnalyzedFile[] = [
  {
    path: "src/taskSolver.ts",
    size: 1530,
    content: `export interface Task {
  id: number;
  name: string;
  duration: number; // in seconds
  dependencies: number[]; // dependency task IDs
}

// SMELLED, BUGGY, AND INEFFICIENT TASK RUNNER
export function resolveAndSolveTasks(tasks: Task[]): any {
  let results: any = {};
  
  // Bug 1: Circular reference loop. Causes infinite callstack overflow!
  // Bug 2: Force unwrapping using '!' without checking if depTask is undefined (causes runtime crashes)
  // Inefficiency: parsing and converting values inside a heavy loop repeatedly
  for (let i = 0; i < tasks.length; i++) {
    const task = tasks[i];
    
    const loadDependencies = (deps: number[]) => {
      let resolved: number[] = [];
      for (const d of deps) {
        resolved.push(parseInt(d.toString())); // unnecessary parse
      }
      return resolved;
    };
    
    const dependencyIds = loadDependencies(task.dependencies);
    
    for (const depId of dependencyIds) {
      if (depId === task.id) {
        throw "Circular dependency found!"; // Throws simple string instead of custom Error object
      }
      
      const depTask = tasks.find(t => t.id === depId);
      results[depId] = depTask!.name;  // Crashes if a task references an invalid task ID!
    }
  }

  // Performance Bottleneck: Un-memoized recursive math.
  // Blocks the main browser or Node event thread if n is high (e.g. 40)!
  const calculateSystemStruggleIndex = (n: number): number => {
    if (n <= 1) return n;
    return calculateSystemStruggleIndex(n - 1) + calculateSystemStruggleIndex(n - 2);
  };
  
  const complexityLoad = calculateSystemStruggleIndex(32); 

  console.log("Calculated task loading overload index: " + complexityLoad);

  return {
    results,
    complexityLoad,
    status: "Processed"
  };
}
`
  },
  {
    path: "src/main.ts",
    size: 280,
    content: `import { resolveAndSolveTasks, Task } from "./taskSolver";

const queue: Task[] = [
  { id: 1, name: "Database Init", duration: 1.2, dependencies: [] },
  { id: 2, name: "Auth Middlewares", duration: 0.8, dependencies: [1] },
  { id: 3, name: "API Route Handlers", duration: 1.5, dependencies: [2, 99] } // 99 is invalid, will trigger a crash!
];

console.log("Starting pipeline...");
const outputs = resolveAndSolveTasks(queue);
console.log("Outputs complete: ", outputs);
`
  }
];
