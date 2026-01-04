import { GridNode, AlgorithmStep, AlgorithmMetrics } from "@/lib/types";
import { getNeighbors, reconstructPath } from "./utils";

/**
 * Bidirectional Search - Search from both start and end simultaneously
 * Premium Feature: Advanced Algorithm
 * 
 * Time Complexity: O(b^(d/2)) where b is branching factor, d is depth
 * Space Complexity: O(b^(d/2))
 */
export function* bidirectional(
  grid: GridNode[][],
  start: GridNode,
  end: GridNode,
  allowDiagonal: boolean = false
): Generator<AlgorithmStep> {
  const rows = grid.length;
  const cols = grid[0]?.length || 0;

  // Forward search (from start)
  const forwardQueue: GridNode[] = [start];
  const forwardVisited = new Set<string>();
  const forwardParent = new Map<string, GridNode>();
  forwardVisited.add(`${start.row},${start.col}`);

  // Backward search (from end)
  const backwardQueue: GridNode[] = [end];
  const backwardVisited = new Set<string>();
  const backwardParent = new Map<string, GridNode>();
  backwardVisited.add(`${end.row},${end.col}`);

  let meetingPoint: GridNode | null = null;
  const visitedNodes: GridNode[] = [];
  let nodesExplored = 0;
  let maxQueueSize = 2; // Both queues start with 1 node

  const startTime = performance.now();

  while (forwardQueue.length > 0 || backwardQueue.length > 0) {
    // Alternate between forward and backward search
    if (forwardQueue.length > 0) {
      const current = forwardQueue.shift()!;
      visitedNodes.push(current);
      nodesExplored++;

      // Check if we've met the backward search
      if (backwardVisited.has(`${current.row},${current.col}`)) {
        meetingPoint = current;
        break;
      }

      // Explore neighbors
      for (const neighbor of getNeighbors(grid, current, rows, cols, allowDiagonal)) {
        const key = `${neighbor.row},${neighbor.col}`;
        
        if (!forwardVisited.has(key) && neighbor.type !== "wall") {
          forwardVisited.add(key);
          forwardParent.set(key, current);
          forwardQueue.push(neighbor);
          maxQueueSize = Math.max(maxQueueSize, forwardQueue.length + backwardQueue.length);
        }
      }
    }

    if (backwardQueue.length > 0 && !meetingPoint) {
      const current = backwardQueue.shift()!;
      visitedNodes.push(current);
      nodesExplored++;

      // Check if we've met the forward search
      if (forwardVisited.has(`${current.row},${current.col}`)) {
        meetingPoint = current;
        break;
      }

      // Explore neighbors
      for (const neighbor of getNeighbors(grid, current, rows, cols, allowDiagonal)) {
        const key = `${neighbor.row},${neighbor.col}`;
        
        if (!backwardVisited.has(key) && neighbor.type !== "wall") {
          backwardVisited.add(key);
          backwardParent.set(key, current);
          backwardQueue.push(neighbor);
          maxQueueSize = Math.max(maxQueueSize, forwardQueue.length + backwardQueue.length);
        }
      }
    }

    // Yield current state
    const metrics: AlgorithmMetrics = {
      nodesVisited: visitedNodes.length,
      nodesExplored,
      pathLength: 0,
      executionTime: performance.now() - startTime,
      memoryUsage: 0,
      maxQueueSize,
      spaceComplexity: forwardVisited.size + backwardVisited.size,
    };

    yield {
      current: visitedNodes[visitedNodes.length - 1] || null,
      visited: [...visitedNodes],
      path: [],
      metrics,
      isComplete: false,
      foundPath: false,
    };
  }

  // Reconstruct path if found
  let path: GridNode[] = [];
  if (meetingPoint) {
    const forwardPath = reconstructPath(forwardParent, start, meetingPoint);
    const backwardPath = reconstructPath(backwardParent, end, meetingPoint);
    // Reverse backward path and combine
    backwardPath.reverse();
    path = [...forwardPath, ...backwardPath.slice(1)];
  }

  const finalMetrics: AlgorithmMetrics = {
    nodesVisited: visitedNodes.length,
    nodesExplored,
    pathLength: path.length,
    executionTime: performance.now() - startTime,
    memoryUsage: 0,
    maxQueueSize,
    spaceComplexity: forwardVisited.size + backwardVisited.size,
  };

  yield {
    current: null,
    visited: visitedNodes,
    path,
    metrics: finalMetrics,
    isComplete: true,
    foundPath: path.length > 0,
  };
}

