import { GridNode, AlgorithmStep, AlgorithmMetrics, HeuristicType } from "@/lib/types";
import { getNeighbors, reconstructPath, PriorityQueue } from "./utils";

/**
 * Dijkstra's Algorithm
 * 
 * Dijkstra's algorithm finds the shortest path from a source node to all other nodes
 * in a weighted graph. It uses a priority queue to always explore the node with
 * the smallest known distance first.
 * 
 * Time Complexity: O((V + E) log V) with binary heap, O(V²) with array
 * Space Complexity: O(V) for distances, previous, and priority queue
 * 
 * @param grid - 2D array of grid nodes
 * @param startNode - Starting node for the search
 * @param endNode - Target node to find
 * @param allowDiagonal - Whether to allow diagonal movement (default: false)
 * @yields AlgorithmStep - Each step of the algorithm execution
 */
export function* dijkstra(
  grid: GridNode[][],
  startNode: GridNode,
  endNode: GridNode,
  allowDiagonal: boolean = false
): Generator<AlgorithmStep> {
  // Initialize data structures
  const distances: Map<GridNode, number> = new Map();
  const previous: Map<GridNode, GridNode | null> = new Map();
  const visited: Set<GridNode> = new Set();
  const priorityQueue = new PriorityQueue<GridNode>();
  const visitedNodes: GridNode[] = [];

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

  // Initialize all nodes with infinite distance
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[0].length; col++) {
      const node = grid[row][col];
      distances.set(node, Infinity);
      previous.set(node, null);
    }
  }

  // Set start node distance to 0
  distances.set(startNode, 0);
  priorityQueue.enqueue(startNode, 0);

  // Main Dijkstra loop
  while (!priorityQueue.isEmpty()) {
    // Extract node with minimum distance
    const current = priorityQueue.dequeue()!;

    // Skip if already visited (can happen with duplicate entries in queue)
    if (visited.has(current)) {
      continue;
    }

    // Mark as visited
    visited.add(current);
    visitedNodes.push(current);
    metrics.nodesExplored++;

    // Update metrics
    metrics.maxQueueSize = Math.max(metrics.maxQueueSize, priorityQueue.length);
    metrics.spaceComplexity = Math.max(
      metrics.spaceComplexity,
      visited.size + priorityQueue.length
    );
    metrics.executionTime = performance.now() - startTime;

    // Check if we've reached the goal
    if (current === endNode) {
      // Reconstruct the path
      const path = reconstructPath(previous, startNode, endNode);
      const pathDistance = distances.get(endNode) || Infinity;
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

    // If current distance is infinity, no path exists from start
    const currentDistance = distances.get(current) ?? Infinity;
    if (currentDistance === Infinity) {
      break;
    }

    // Explore neighbors
    const neighbors = getNeighbors(grid, current, allowDiagonal);

    for (const { node: neighbor, cost } of neighbors) {
      // Skip if already visited or is a wall
      if (visited.has(neighbor) || neighbor.type === "wall") {
        continue;
      }

      // Calculate new distance (current distance + edge cost)
      const newDistance = currentDistance + cost;
      const neighborDistance = distances.get(neighbor) ?? Infinity;

      // If we found a shorter path, update it
      if (newDistance < neighborDistance) {
        distances.set(neighbor, newDistance);
        previous.set(neighbor, current);

        // Add or update in priority queue
        if (!priorityQueue.contains(neighbor)) {
          priorityQueue.enqueue(neighbor, newDistance);
        } else {
          priorityQueue.updatePriority(neighbor, newDistance);
        }

        // Yield step for each distance update
        yield {
          current: neighbor,
          visited: Array.from(visited),
          path: [],
          metrics: {
            ...metrics,
            nodesVisited: visited.size,
            maxQueueSize: Math.max(metrics.maxQueueSize, priorityQueue.length),
          },
          isComplete: false,
          foundPath: false,
        };
      }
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
