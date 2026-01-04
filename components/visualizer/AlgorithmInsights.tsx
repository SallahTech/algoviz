"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlgorithmStep, AlgorithmType, GridNode } from "@/lib/types";
import { motion } from "framer-motion";

interface AlgorithmInsightsProps {
  currentStep: AlgorithmStep | null;
  algorithmType: AlgorithmType;
}

/**
 * AlgorithmInsights - Explains algorithm decisions and current state
 * 
 * Features:
 * - Plain English explanations
 * - Heuristic values for A*
 * - Priority queue state
 * - Current step explanation
 */
export function AlgorithmInsights({
  currentStep,
  algorithmType,
}: AlgorithmInsightsProps) {
  if (!currentStep) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-white">Algorithm Insights</CardTitle>
          <CardDescription className="text-slate-300">Waiting for algorithm to start...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const explainCurrentStep = (): string => {
    if (currentStep.isComplete) {
      if (currentStep.foundPath) {
        return `✅ Path found! The algorithm successfully discovered a route from start to end with ${currentStep.path.length} cells.`;
      } else {
        return `❌ No path found. The algorithm explored all reachable nodes but couldn't find a route to the destination.`;
      }
    }

    if (!currentStep.current) {
      return "Initializing algorithm...";
    }

    const current = currentStep.current;
    const visitedCount = currentStep.visited.length;
    const openSetSize = currentStep.openSet?.length || 0;

    switch (algorithmType) {
      case "astar":
        return `Exploring node at (${current.row}, ${current.col}). A* is evaluating this node using f(n) = g(n) + h(n), where g(n) is the cost from start and h(n) is the heuristic estimate to the goal. ${openSetSize} nodes remain in the open set.`;
      
      case "bfs":
        return `Processing node at (${current.row}, ${current.col}). BFS explores nodes level by level, ensuring the shortest path in unweighted graphs. Currently ${visitedCount} nodes visited, ${openSetSize} in queue.`;
      
      case "dfs":
        return `Exploring node at (${current.row}, ${current.col}). DFS goes deep before backtracking, using a stack. ${visitedCount} nodes visited so far.`;
      
      case "dijkstra":
        return `Evaluating node at (${current.row}, ${current.col}). Dijkstra's finds shortest paths in weighted graphs by always expanding the node with minimum distance. ${visitedCount} nodes processed.`;
      
      default:
        return `Processing node at (${current.row}, ${current.col}).`;
    }
  };

  const getHeuristicInfo = () => {
    if (algorithmType !== "astar" || !currentStep.current) return null;

    // For A*, we can show heuristic information
    return {
      explanation: "A* uses f(n) = g(n) + h(n) where:",
      gScore: "g(n): Actual cost from start to current node",
      hScore: "h(n): Estimated cost from current node to goal (heuristic)",
      fScore: "f(n): Total estimated cost (used for prioritization)",
    };
  };

  const getQueueInfo = () => {
    if (!currentStep.openSet || currentStep.openSet.length === 0) {
      return null;
    }

    return {
      size: currentStep.openSet.length,
      topNodes: currentStep.openSet.slice(0, 5).map((node) => ({
        row: node.row,
        col: node.col,
      })),
    };
  };

  const heuristicInfo = getHeuristicInfo();
  const queueInfo = getQueueInfo();

  return (
    <div className="space-y-4">
      {/* Current Step Explanation */}
      <Card>
        <CardHeader>
          <CardTitle className="text-white">Current Step</CardTitle>
          <CardDescription className="text-slate-300">What the algorithm is doing right now</CardDescription>
        </CardHeader>
        <CardContent>
          <motion.p
            key={currentStep.current?.row + currentStep.current?.col}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="text-sm leading-relaxed"
          >
            {explainCurrentStep()}
          </motion.p>
        </CardContent>
      </Card>

      {/* Algorithm-Specific Insights */}
      {algorithmType === "astar" && heuristicInfo && (
        <Card>
          <CardHeader>
            <CardTitle className="text-white">A* Heuristic Information</CardTitle>
            <CardDescription className="text-slate-300">How A* makes decisions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm">{heuristicInfo.explanation}</p>
            <div className="space-y-1 pl-4 border-l-2 border-primary">
              <p className="text-xs text-muted-foreground dark:text-slate-300">
                <strong>g(n):</strong> {heuristicInfo.gScore}
              </p>
              <p className="text-xs text-muted-foreground dark:text-slate-300">
                <strong>h(n):</strong> {heuristicInfo.hScore}
              </p>
              <p className="text-xs text-muted-foreground dark:text-slate-300">
                <strong>f(n):</strong> {heuristicInfo.fScore}
              </p>
            </div>
            <div className="mt-4 p-3 bg-muted rounded-md">
              <p className="text-xs text-muted-foreground dark:text-slate-300">
                <strong>Why this node?</strong> A* always expands the node with
                the lowest f-score, balancing between actual cost and estimated
                remaining cost.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Queue/Stack State */}
      {queueInfo && (
        <Card>
          <CardHeader>
            <CardTitle className="text-white">
              {algorithmType === "astar" || algorithmType === "dijkstra"
                ? "Priority Queue"
                : algorithmType === "bfs"
                ? "Queue"
                : "Stack"}
            </CardTitle>
            <CardDescription className="text-slate-300">
              Current state of the{" "}
              {algorithmType === "astar" || algorithmType === "dijkstra"
                ? "priority queue"
                : algorithmType === "bfs"
                ? "queue (FIFO)"
                : "stack (LIFO)"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm">
                <strong>Size:</strong> {queueInfo.size} nodes
              </p>
              {queueInfo.topNodes.length > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground dark:text-slate-300 mb-2">
                    Top nodes:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {queueInfo.topNodes.map((node, idx) => (
                      <motion.span
                        key={`${node.row}-${node.col}`}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.1 }}
                        className="px-2 py-1 bg-muted rounded text-xs font-mono"
                      >
                        ({node.row}, {node.col})
                      </motion.span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Algorithm Characteristics */}
      <Card>
        <CardHeader>
          <CardTitle className="text-white">Algorithm Characteristics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {algorithmType === "bfs" && (
              <div>
                <p className="text-sm font-medium mb-1">Breadth-First Search</p>
                <ul className="text-xs text-muted-foreground dark:text-slate-300 space-y-1 list-disc list-inside">
                  <li>Guarantees shortest path in unweighted graphs</li>
                  <li>Uses queue (FIFO) - explores level by level</li>
                  <li>Time: O(V + E), Space: O(V)</li>
                </ul>
              </div>
            )}
            {algorithmType === "dfs" && (
              <div>
                <p className="text-sm font-medium mb-1">Depth-First Search</p>
                <ul className="text-xs text-muted-foreground dark:text-slate-300 space-y-1 list-disc list-inside">
                  <li>Doesn't guarantee shortest path</li>
                  <li>Uses stack (LIFO) - explores deep before backtracking</li>
                  <li>Time: O(V + E), Space: O(V) or O(h) with recursion</li>
                </ul>
              </div>
            )}
            {algorithmType === "dijkstra" && (
              <div>
                <p className="text-sm font-medium mb-1">Dijkstra's Algorithm</p>
                <ul className="text-xs text-muted-foreground dark:text-slate-300 space-y-1 list-disc list-inside">
                  <li>Finds shortest path in weighted graphs</li>
                  <li>Uses priority queue - always expands minimum distance</li>
                  <li>Time: O((V + E) log V), Space: O(V)</li>
                </ul>
              </div>
            )}
            {algorithmType === "astar" && (
              <div>
                <p className="text-sm font-medium mb-1">A* Search</p>
                <ul className="text-xs text-muted-foreground dark:text-slate-300 space-y-1 list-disc list-inside">
                  <li>Optimal pathfinding with heuristic guidance</li>
                  <li>Uses priority queue with f(n) = g(n) + h(n)</li>
                  <li>More efficient than Dijkstra when good heuristic exists</li>
                  <li>Time: O(b^d) worst case, O(E) with good heuristic</li>
                </ul>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

