export type NodeType = "empty" | "wall" | "start" | "end" | "visited" | "path" | "current";

export type CellState = NodeType;

export type TerrainType = "grass" | "water" | "mountain" | "sand" | "forest";
export type AdvancedAlgorithmType = "bidirectional" | "jps" | "theta" | "dstar";
export type AlgorithmTypeExtended = AlgorithmType | AdvancedAlgorithmType;

export interface GridNode {
  row: number;
  col: number;
  type: NodeType;
  distance: number;
  previous: GridNode | null;
  isVisited: boolean;
  isPath: boolean;
  weight?: number; // For weighted graphs (premium feature)
  terrain?: TerrainType; // For terrain types (premium feature)
}

export interface AlgorithmState {
  isRunning: boolean;
  isPaused: boolean;
  speed: number;
  currentStep: number;
  totalSteps: number;
}

export type AlgorithmType = "astar" | "bfs" | "dfs" | "dijkstra" | "bidirectional";

export interface AlgorithmMetrics {
  nodesVisited: number;
  pathLength: number;
  executionTime: number;
  memoryUsage: number;
  nodesExplored: number;
  maxQueueSize: number;
  spaceComplexity: number;
}

export type HeuristicType = "manhattan" | "euclidean" | "diagonal";

export interface AlgorithmStep {
  current: GridNode | null;
  visited: GridNode[];
  openSet?: GridNode[];
  path: GridNode[];
  metrics: AlgorithmMetrics;
  isComplete: boolean;
  foundPath: boolean;
}

export interface NeighborInfo {
  node: GridNode;
  cost: number; // Weight/cost to reach this neighbor
  isDiagonal: boolean;
}

