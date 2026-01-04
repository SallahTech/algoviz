import { useState, useCallback } from "react";
import { GridNode, AlgorithmType, AlgorithmMetrics } from "@/lib/types";
import { aStar } from "@/lib/algorithms/astar";
import { bfs } from "@/lib/algorithms/bfs";
import { dfs } from "@/lib/algorithms/dfs";
import { dijkstra } from "@/lib/algorithms/dijkstra";

export function useAlgorithm() {
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState(50);
  const [metrics, setMetrics] = useState<AlgorithmMetrics>({
    nodesVisited: 0,
    pathLength: 0,
    executionTime: 0,
    memoryUsage: 0,
  });

  const runAlgorithm = useCallback(
    async (
      algorithm: AlgorithmType,
      grid: GridNode[][],
      startNode: GridNode,
      endNode: GridNode,
      onStep?: (node: GridNode) => void
    ) => {
      setIsRunning(true);
      setIsPaused(false);
      const startTime = performance.now();

      let path: GridNode[] = [];
      let visitedCount = 0;

      switch (algorithm) {
        case "astar":
          path = aStar(grid, startNode, endNode);
          break;
        case "bfs":
          path = bfs(grid, startNode, endNode);
          break;
        case "dfs":
          path = dfs(grid, startNode, endNode);
          break;
        case "dijkstra":
          path = dijkstra(grid, startNode, endNode);
          break;
      }

      // Simulate step-by-step visualization
      for (const node of path) {
        if (isPaused) {
          await new Promise((resolve) => {
            const checkResume = () => {
              if (!isPaused) {
                resolve(undefined);
              } else {
                setTimeout(checkResume, 100);
              }
            };
            checkResume();
          });
        }

        visitedCount++;
        onStep?.(node);

        await new Promise((resolve) => setTimeout(resolve, speed));

        setMetrics({
          nodesVisited: visitedCount,
          pathLength: path.length,
          executionTime: performance.now() - startTime,
          memoryUsage: (performance as any).memory?.usedJSHeapSize
            ? (performance as any).memory.usedJSHeapSize / 1048576
            : 0,
        });
      }

      setIsRunning(false);
      return path;
    },
    [speed, isPaused]
  );

  const pause = useCallback(() => {
    setIsPaused(true);
  }, []);

  const resume = useCallback(() => {
    setIsPaused(false);
  }, []);

  const reset = useCallback(() => {
    setIsRunning(false);
    setIsPaused(false);
    setMetrics({
      nodesVisited: 0,
      pathLength: 0,
      executionTime: 0,
      memoryUsage: 0,
    });
  }, []);

  return {
    isRunning,
    isPaused,
    speed,
    setSpeed,
    metrics,
    runAlgorithm,
    pause,
    resume,
    reset,
  };
}

