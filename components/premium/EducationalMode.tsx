"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useFeatureFlags } from "@/lib/store/featureFlags";
import { PremiumBadge, PremiumLock } from "./PremiumBadge";
import { AlgorithmStep } from "@/lib/types";
import { BookOpen, Code, BarChart3, HelpCircle } from "lucide-react";

interface EducationalModeProps {
  currentStep: AlgorithmStep | null;
  algorithmType: string;
}

const ALGORITHM_CODE: Record<string, string> = {
  astar: `function aStar(grid, start, end) {
  const openSet = [start];
  const closedSet = new Set();
  const gScore = new Map();
  const fScore = new Map();
  
  gScore.set(start, 0);
  fScore.set(start, heuristic(start, end));
  
  while (openSet.length > 0) {
    const current = nodeWithLowestF(openSet);
    
    if (current === end) {
      return reconstructPath(cameFrom, current);
    }
    
    openSet.remove(current);
    closedSet.add(current);
    
    for (const neighbor of getNeighbors(current)) {
      if (closedSet.has(neighbor)) continue;
      
      const tentativeG = gScore.get(current) + 
                        distance(current, neighbor);
      
      if (!openSet.includes(neighbor)) {
        openSet.push(neighbor);
      } else if (tentativeG >= gScore.get(neighbor)) {
        continue;
      }
      
      cameFrom.set(neighbor, current);
      gScore.set(neighbor, tentativeG);
      fScore.set(neighbor, tentativeG + 
                heuristic(neighbor, end));
    }
  }
  
  return null; // No path found
}`,
  bfs: `function bfs(grid, start, end) {
  const queue = [start];
  const visited = new Set();
  const parent = new Map();
  
  visited.add(start);
  
  while (queue.length > 0) {
    const current = queue.shift();
    
    if (current === end) {
      return reconstructPath(parent, current);
    }
    
    for (const neighbor of getNeighbors(current)) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        parent.set(neighbor, current);
        queue.push(neighbor);
      }
    }
  }
  
  return null; // No path found
}`,
};

export function EducationalMode({ currentStep, algorithmType }: EducationalModeProps) {
  const [quizMode, setQuizMode] = useState(false);
  const [quizAnswer, setQuizAnswer] = useState<string>("");
  const { enableEducationalMode } = useFeatureFlags();

  const explainStep = (): string => {
    if (!currentStep) return "Waiting for algorithm to start...";
    
    if (currentStep.isComplete) {
      return currentStep.foundPath
        ? `✅ Path found! The algorithm successfully discovered a route with ${currentStep.path.length} cells.`
        : "❌ No path found. The algorithm explored all reachable nodes.";
    }

    const current = currentStep.current;
    if (!current) return "Initializing algorithm...";

    switch (algorithmType) {
      case "astar":
        return `Exploring node (${current.row}, ${current.col}). A* evaluates nodes using f(n) = g(n) + h(n), where g(n) is the cost from start and h(n) is the heuristic estimate to the goal.`;
      case "bfs":
        return `Processing node (${current.row}, ${current.col}). BFS explores nodes level by level, ensuring the shortest path in unweighted graphs.`;
      case "dfs":
        return `Exploring node (${current.row}, ${current.col}). DFS goes deep before backtracking, using a stack.`;
      case "dijkstra":
        return `Evaluating node (${current.row}, ${current.col}). Dijkstra's finds shortest paths by always expanding the node with minimum distance.`;
      default:
        return `Processing node (${current.row}, ${current.col}).`;
    }
  };

  return (
    <Card className="backdrop-blur-xl bg-white/5 border-white/10">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-white">Educational Mode</CardTitle>
            <CardDescription className="text-slate-300">Learn algorithms step-by-step</CardDescription>
          </div>
          <PremiumBadge />
        </div>
      </CardHeader>
      <CardContent>
        <PremiumLock feature="enableEducationalMode">
          <Tabs defaultValue="explanation" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="explanation">Explanation</TabsTrigger>
              <TabsTrigger value="code">Code</TabsTrigger>
              <TabsTrigger value="complexity">Complexity</TabsTrigger>
              <TabsTrigger value="quiz">Quiz</TabsTrigger>
            </TabsList>

            <TabsContent value="explanation" className="space-y-4">
              <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                <div className="flex items-start gap-2">
                  <BookOpen className="w-5 h-5 text-violet-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-white mb-2">Current Step</h4>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {explainStep()}
                    </p>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="code" className="space-y-4">
              <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                <div className="flex items-start gap-2 mb-2">
                  <Code className="w-5 h-5 text-violet-400 mt-0.5" />
                  <h4 className="font-medium text-white">Algorithm Implementation</h4>
                </div>
                {ALGORITHM_CODE[algorithmType] ? (
                  <pre className="p-4 bg-slate-900 rounded-lg overflow-x-auto text-sm text-slate-300 font-mono">
                    <code>{ALGORITHM_CODE[algorithmType]}</code>
                  </pre>
                ) : (
                  <p className="text-sm text-slate-400">Code view not available for this algorithm</p>
                )}
              </div>
            </TabsContent>

            <TabsContent value="complexity" className="space-y-4">
              <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                <div className="flex items-start gap-2 mb-4">
                  <BarChart3 className="w-5 h-5 text-violet-400 mt-0.5" />
                  <h4 className="font-medium text-white">Complexity Analysis</h4>
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-white mb-1">Time Complexity</p>
                    <p className="text-sm text-slate-300">
                      {algorithmType === "astar" && "O(b^d) where b is branching factor, d is depth"}
                      {algorithmType === "bfs" && "O(V + E) where V is vertices, E is edges"}
                      {algorithmType === "dfs" && "O(V + E) where V is vertices, E is edges"}
                      {algorithmType === "dijkstra" && "O((V + E) log V) with binary heap"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white mb-1">Space Complexity</p>
                    <p className="text-sm text-slate-300">
                      {algorithmType === "astar" && "O(b^d) for storing all nodes"}
                      {algorithmType === "bfs" && "O(V) for queue and visited set"}
                      {algorithmType === "dfs" && "O(V) for recursion stack"}
                      {algorithmType === "dijkstra" && "O(V) for distance map and priority queue"}
                    </p>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="quiz" className="space-y-4">
              <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                <div className="flex items-start gap-2 mb-4">
                  <HelpCircle className="w-5 h-5 text-violet-400 mt-0.5" />
                  <h4 className="font-medium text-white">Quiz Mode</h4>
                </div>
                <p className="text-sm text-slate-300 mb-4">
                  Predict what the algorithm will do next!
                </p>
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    onClick={() => setQuizMode(!quizMode)}
                    className="w-full text-white border-white/20 hover:bg-white/10"
                  >
                    {quizMode ? "Exit Quiz Mode" : "Start Quiz"}
                  </Button>
                  {quizMode && (
                    <div className="space-y-2">
                      <p className="text-sm text-white">What will the algorithm explore next?</p>
                      <input
                        type="text"
                        value={quizAnswer}
                        onChange={(e) => setQuizAnswer(e.target.value)}
                        placeholder="Enter coordinates (row, col)"
                        className="w-full px-3 py-2 bg-white/5 border border-white/20 rounded-md text-white placeholder:text-slate-400"
                      />
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </PremiumLock>
      </CardContent>
    </Card>
  );
}

