import { GridNode, AlgorithmStep, AlgorithmMetrics } from "@/lib/types";
import { getNeighbors, reconstructPath } from "./utils";

/**
 * Depth-First Search (DFS) Algorithm
 * 
 * DFS explores as far as possible along each branch before backtracking.
 * It uses a stack (LIFO) instead of a queue, making it memory-efficient but
 * doesn't guarantee the shortest path.
 * 
 * Time Complexity: O(V + E) where V is vertices and E is edges
 * Space Complexity: O(V) for the stack and visited set (can be O(h) with recursion)
 * 
 * @param grid - 2D array of grid nodes
 * @param startNode - Starting node for the search
 * @param endNode - Target node to find
 * @param allowDiagonal - Whether to allow diagonal movement (default: false)
 * @yields AlgorithmStep - Each step of the algorithm execution
 */
export function* dfs(
  grid: GridNode[][],
  startNode: GridNode,
  endNode: GridNode,
  allowDiagonal: boolean = false
): Generator<AlgorithmStep> {
  // Initialize data structures
  const stack: GridNode[] = [startNode];
  const visited: Set<GridNode> = new Set([startNode]);
  const cameFrom: Map<GridNode, GridNode> = new Map();
  const visitedNodes: GridNode[] = [startNode];

  // Initialize metrics
  const startTime = performance.now();
  let metrics: AlgorithmMetrics = {
    nodesExplored: 0,
    nodesVisited: 0,
    pathLength: 0,
    executionTime: 0,
    memoryUsage: 0,
    maxQueueSize: 1,
    spaceComplexity: 1,
  };

  // Edge case: Start and end are the same
  if (startNode === endNode) {
    yield {
      current: startNode,
      visited: [startNode],
      path: [startNode],
      metrics: {
        ...metrics,
        nodesExplored: 1,
        nodesVisited: 1,
        pathLength: 1,
        executionTime: performance.now() - startTime,
      },
      isComplete: true,
      foundPath: true,
    };
    return;
  }

  // Edge case: Start or end is a wall
  if (startNode.type === "wall" || endNode.type === "wall") {
    yield {
      current: null,
      visited: [],
      path: [],
      metrics: {
        ...metrics,
        executionTime: performance.now() - startTime,
      },
      isComplete: true,
      foundPath: false,
    };
    return;
  }

  // Main DFS loop
  while (stack.length > 0) {
    // Pop the top node (LIFO)
    const current = stack.pop()!;
    metrics.nodesExplored++;

    // Update metrics
    metrics.maxQueueSize = Math.max(metrics.maxQueueSize, stack.length);
    metrics.spaceComplexity = Math.max(
      metrics.spaceComplexity,
      visited.size + stack.length
    );
    metrics.executionTime = performance.now() - startTime;

    // Check if we've reached the goal
    if (current === endNode) {
      // Reconstruct the path
      const path = reconstructPath(cameFrom, startNode, endNode);
      metrics.pathLength = path.length;
      metrics.nodesVisited = visited.size;

      yield {
        current,
        visited: Array.from(visited),
        path,
        metrics: { ...metrics },
        isComplete: true,
        foundPath: true,
      };
      return;
    }

    // Explore neighbors (process in reverse order for more intuitive visualization)
    const neighbors = getNeighbors(grid, current, allowDiagonal);
    const unvisitedNeighbors = neighbors.filter(
      ({ node }) => !visited.has(node) && node.type !== "wall"
    );

    // Process neighbors in reverse to maintain consistent exploration order
    for (let i = unvisitedNeighbors.length - 1; i >= 0; i--) {
      const { node: neighbor } = unvisitedNeighbors[i];

      // Mark as visited and add to stack
      visited.add(neighbor);
      visitedNodes.push(neighbor);
      cameFrom.set(neighbor, current);
      stack.push(neighbor);

      // Yield step for each neighbor discovery
      yield {
        current: neighbor,
        visited: Array.from(visited),
        path: [],
        metrics: {
          ...metrics,
          nodesVisited: visited.size,
          maxQueueSize: Math.max(metrics.maxQueueSize, stack.length),
        },
        isComplete: false,
        foundPath: false,
      };
    }

    // Yield step after processing current node
    yield {
      current,
      visited: Array.from(visited),
      path: [],
      metrics: { ...metrics },
      isComplete: false,
      foundPath: false,
    };
  }

  // No path found
  metrics.nodesVisited = visited.size;
  metrics.executionTime = performance.now() - startTime;

  yield {
    current: null,
    visited: Array.from(visited),
    path: [],
    metrics: { ...metrics },
    isComplete: true,
    foundPath: false,
  };
}
