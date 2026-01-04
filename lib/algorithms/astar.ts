import { GridNode, AlgorithmStep, AlgorithmMetrics, HeuristicType } from "@/lib/types";
import {
  getNeighbors,
  reconstructPath,
  PriorityQueue,
  manhattanDistance,
  euclideanDistance,
  diagonalDistance,
} from "./utils";

/**
 * A* Search Algorithm
 * 
 * A* is an informed search algorithm that uses both the actual cost from start (g-score)
 * and an estimated cost to the goal (h-score) to find the optimal path.
 * 
 * f(n) = g(n) + h(n)
 * - g(n): actual cost from start to node n
 * - h(n): heuristic estimate from node n to goal
 * 
 * Time Complexity: O(b^d) where b is branching factor and d is depth (worst case)
 *                 O(E) in practice with good heuristic
 * Space Complexity: O(V) for open set, closed set, and cameFrom map
 * 
 * @param grid - 2D array of grid nodes
 * @param startNode - Starting node for the search
 * @param endNode - Target node to find
 * @param heuristic - Type of heuristic to use: "manhattan", "euclidean", or "diagonal"
 * @param allowDiagonal - Whether to allow diagonal movement (default: false)
 * @yields AlgorithmStep - Each step of the algorithm execution
 */
export function* aStar(
  grid: GridNode[][],
  startNode: GridNode,
  endNode: GridNode,
  heuristic: HeuristicType = "manhattan",
  allowDiagonal: boolean = false
): Generator<AlgorithmStep> {
  // Initialize data structures
  const openSet = new PriorityQueue<GridNode>();
  const closedSet: Set<GridNode> = new Set();
  const cameFrom: Map<GridNode, GridNode> = new Map();
  const gScore: Map<GridNode, number> = new Map();
  const fScore: Map<GridNode, number> = new Map();
  const visitedNodes: GridNode[] = [];

  // Select heuristic function based on type
  const heuristicFn = (nodeA: GridNode, nodeB: GridNode): number => {
    switch (heuristic) {
      case "manhattan":
        return manhattanDistance(nodeA, nodeB);
      case "euclidean":
        return euclideanDistance(nodeA, nodeB);
      case "diagonal":
        return diagonalDistance(nodeA, nodeB);
      default:
        return manhattanDistance(nodeA, nodeB);
    }
  };

  // Initialize metrics
  const startTime = performance.now();
  let metrics: AlgorithmMetrics = {
    nodesExplored: 0,
    nodesVisited: 0,
    pathLength: 0,
    executionTime: 0,
    memoryUsage: 0,
    maxQueueSize: 0,
    spaceComplexity: 0,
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

  // Initialize start node
  gScore.set(startNode, 0);
  fScore.set(startNode, heuristicFn(startNode, endNode));
  openSet.enqueue(startNode, fScore.get(startNode)!);

  // Main A* loop
  while (!openSet.isEmpty()) {
    // Get node with lowest f-score
    const current = openSet.dequeue()!;

    // Skip if already processed (can happen with duplicate entries)
    if (closedSet.has(current)) {
      continue;
    }

    // Move current from open set to closed set
    closedSet.add(current);
    visitedNodes.push(current);
    metrics.nodesExplored++;

    // Update metrics
    metrics.maxQueueSize = Math.max(metrics.maxQueueSize, openSet.length);
    metrics.spaceComplexity = Math.max(
      metrics.spaceComplexity,
      closedSet.size + openSet.length
    );
    metrics.executionTime = performance.now() - startTime;

    // Check if we've reached the goal
    if (current === endNode) {
      // Reconstruct the path
      const path = reconstructPath(cameFrom, startNode, endNode);
      metrics.pathLength = path.length;
      metrics.nodesVisited = closedSet.size;

      yield {
        current,
        visited: Array.from(closedSet),
        openSet: openSet.toArray(),
        path,
        metrics: { ...metrics },
        isComplete: true,
        foundPath: true,
      };
      return;
    }

    // Explore neighbors
    const neighbors = getNeighbors(grid, current, allowDiagonal);

    for (const { node: neighbor, cost, isDiagonal } of neighbors) {
      // Skip if in closed set or is a wall
      if (closedSet.has(neighbor) || neighbor.type === "wall") {
        continue;
      }

      // Calculate tentative g-score (cost from start to neighbor)
      const currentGScore = gScore.get(current) ?? Infinity;
      const tentativeGScore = currentGScore + cost;

      // Get neighbor's current g-score
      const neighborGScore = gScore.get(neighbor) ?? Infinity;

      // If we found a better path to this neighbor
      if (tentativeGScore < neighborGScore) {
        // Update the path
        cameFrom.set(neighbor, current);
        gScore.set(neighbor, tentativeGScore);

        // Calculate f-score (g-score + heuristic)
        const hScore = heuristicFn(neighbor, endNode);
        const newFScore = tentativeGScore + hScore;
        fScore.set(neighbor, newFScore);

        // Add or update in open set
        if (!openSet.contains(neighbor)) {
          openSet.enqueue(neighbor, newFScore);
        } else {
          openSet.updatePriority(neighbor, newFScore);
        }

        // Yield step for each neighbor evaluation
        yield {
          current: neighbor,
          visited: Array.from(closedSet),
          openSet: openSet.toArray(),
          path: [],
          metrics: {
            ...metrics,
            nodesVisited: closedSet.size,
            maxQueueSize: Math.max(metrics.maxQueueSize, openSet.length),
          },
          isComplete: false,
          foundPath: false,
        };
      }
    }

    // Yield step after processing current node
    yield {
      current,
      visited: Array.from(closedSet),
      openSet: openSet.toArray(),
      path: [],
      metrics: { ...metrics },
      isComplete: false,
      foundPath: false,
    };
  }

  // No path found
  metrics.nodesVisited = closedSet.size;
  metrics.executionTime = performance.now() - startTime;

  yield {
    current: null,
    visited: Array.from(closedSet),
    openSet: [],
    path: [],
    metrics: { ...metrics },
    isComplete: true,
    foundPath: false,
  };
}
