import { GridNode, AlgorithmStep, AlgorithmMetrics } from "@/lib/types";
import { getNeighbors, reconstructPath } from "./utils";

/**
 * Breadth-First Search (BFS) Algorithm
 * 
 * BFS explores all nodes at the current depth level before moving to the next level.
 * It guarantees finding the shortest path in unweighted graphs.
 * 
 * Time Complexity: O(V + E) where V is vertices and E is edges
 * Space Complexity: O(V) for the queue and visited set
 * 
 * @param grid - 2D array of grid nodes
 * @param startNode - Starting node for the search
 * @param endNode - Target node to find
 * @param allowDiagonal - Whether to allow diagonal movement (default: false)
 * @yields AlgorithmStep - Each step of the algorithm execution
 */
export function* bfs(
  grid: GridNode[][],
  startNode: GridNode,
  endNode: GridNode,
  allowDiagonal: boolean = false
): Generator<AlgorithmStep> {
  // Initialize data structures
  const queue: GridNode[] = [startNode];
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

  // Main BFS loop
  while (queue.length > 0) {
    // Dequeue the front node (FIFO)
    const current = queue.shift()!;
    metrics.nodesExplored++;

    // Update metrics
    metrics.maxQueueSize = Math.max(metrics.maxQueueSize, queue.length);
    metrics.spaceComplexity = Math.max(
      metrics.spaceComplexity,
      visited.size + queue.length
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

    // Explore neighbors
    const neighbors = getNeighbors(grid, current, allowDiagonal);

    for (const { node: neighbor, cost } of neighbors) {
      // Skip if already visited or is a wall
      if (visited.has(neighbor) || neighbor.type === "wall") {
        continue;
      }

      // Mark as visited and add to queue
      visited.add(neighbor);
      visitedNodes.push(neighbor);
      cameFrom.set(neighbor, current);
      queue.push(neighbor);

      // Yield step for each neighbor discovery
      yield {
        current: neighbor,
        visited: Array.from(visited),
        path: [],
        metrics: {
          ...metrics,
          nodesVisited: visited.size,
          maxQueueSize: Math.max(metrics.maxQueueSize, queue.length),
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
