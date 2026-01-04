import { GridNode } from "@/lib/types";

/**
 * Get neighbors of a node, supporting both 4-directional and 8-directional (diagonal) movement
 * @param grid - The grid of nodes
 * @param node - The current node
 * @param allowDiagonal - Whether to include diagonal neighbors (default: false)
 * @returns Array of neighbor nodes with their costs
 */
export function getNeighbors(
  grid: GridNode[][],
  node: GridNode,
  allowDiagonal: boolean = false
): Array<{ node: GridNode; cost: number; isDiagonal: boolean }> {
  const neighbors: Array<{ node: GridNode; cost: number; isDiagonal: boolean }> = [];
  const { row, col } = node;
  const rows = grid.length;
  const cols = grid[0]?.length || 0;

  // 4-directional movement (up, down, left, right)
  const cardinalDirections = [
    [-1, 0], // Up
    [1, 0],  // Down
    [0, -1], // Left
    [0, 1],  // Right
  ];

  // 8-directional movement (includes diagonals)
  const diagonalDirections = [
    [-1, -1], // Up-Left
    [-1, 1],  // Up-Right
    [1, -1],  // Down-Left
    [1, 1],   // Down-Right
  ];

  // Process cardinal directions (cost: 1)
  for (const [dr, dc] of cardinalDirections) {
    const newRow = row + dr;
    const newCol = col + dc;

    if (newRow >= 0 && newRow < rows && newCol >= 0 && newCol < cols) {
      const neighbor = grid[newRow][newCol];
      if (neighbor.type !== "wall") {
        neighbors.push({ node: neighbor, cost: 1, isDiagonal: false });
      }
    }
  }

  // Process diagonal directions (cost: √2 ≈ 1.414)
  if (allowDiagonal) {
    for (const [dr, dc] of diagonalDirections) {
      const newRow = row + dr;
      const newCol = col + dc;

      if (newRow >= 0 && newRow < rows && newCol >= 0 && newCol < cols) {
        const neighbor = grid[newRow][newCol];
        if (neighbor.type !== "wall") {
          neighbors.push({ node: neighbor, cost: Math.SQRT2, isDiagonal: true });
        }
      }
    }
  }

  return neighbors;
}

/**
 * Calculate Manhattan distance (L1 norm) between two nodes
 * Suitable for grids where only 4-directional movement is allowed
 */
export function manhattanDistance(nodeA: GridNode, nodeB: GridNode): number {
  return Math.abs(nodeA.row - nodeB.row) + Math.abs(nodeA.col - nodeB.col);
}

/**
 * Calculate Euclidean distance (L2 norm) between two nodes
 * Suitable for grids with diagonal movement
 */
export function euclideanDistance(nodeA: GridNode, nodeB: GridNode): number {
  const dr = nodeA.row - nodeB.row;
  const dc = nodeA.col - nodeB.col;
  return Math.sqrt(dr * dr + dc * dc);
}

/**
 * Calculate diagonal distance (Chebyshev distance) between two nodes
 * Optimized for 8-directional movement
 */
export function diagonalDistance(nodeA: GridNode, nodeB: GridNode): number {
  const dr = Math.abs(nodeA.row - nodeB.row);
  const dc = Math.abs(nodeA.col - nodeB.col);
  return Math.max(dr, dc) + (Math.SQRT2 - 1) * Math.min(dr, dc);
}

/**
 * Reconstruct path from start to end using cameFrom map
 */
export function reconstructPath(
  cameFrom: Map<GridNode, GridNode>,
  start: GridNode,
  end: GridNode
): GridNode[] {
  const path: GridNode[] = [];
  let current: GridNode | null = end;

  while (current && current !== start) {
    path.unshift(current);
    current = cameFrom.get(current) || null;
  }

  if (current === start) {
    path.unshift(start);
  }

  return path;
}

/**
 * Simple priority queue implementation for A* and Dijkstra
 */
export class PriorityQueue<T> {
  private items: Array<{ item: T; priority: number }> = [];

  enqueue(item: T, priority: number): void {
    this.items.push({ item, priority });
    this.items.sort((a, b) => a.priority - b.priority);
  }

  dequeue(): T | undefined {
    return this.items.shift()?.item;
  }

  peek(): T | undefined {
    return this.items[0]?.item;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  get length(): number {
    return this.items.length;
  }

  contains(item: T): boolean {
    return this.items.some((i) => i.item === item);
  }

  updatePriority(item: T, newPriority: number): void {
    const index = this.items.findIndex((i) => i.item === item);
    if (index !== -1) {
      this.items[index].priority = newPriority;
      this.items.sort((a, b) => a.priority - b.priority);
    }
  }

  toArray(): T[] {
    return this.items.map((i) => i.item);
  }
}

