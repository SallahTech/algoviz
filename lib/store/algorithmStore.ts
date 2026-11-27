import { create } from "zustand";
import { AlgorithmType, GridNode, HeuristicType, NodeType } from "@/lib/types";

interface AlgorithmState {
  selectedAlgorithm: AlgorithmType;
  grid: GridNode[][];
  startNode: GridNode | null;
  endNode: GridNode | null;
  isRunning: boolean;
  isPaused: boolean;
  speed: number;
  heuristic: HeuristicType;
  setHeuristic: (heuristic: HeuristicType) => void;
  setSelectedAlgorithm: (algorithm: AlgorithmType) => void;
  setGrid: (grid: GridNode[][]) => void;
  setStartNode: (node: GridNode | null) => void;
  setEndNode: (node: GridNode | null) => void;
  setIsRunning: (running: boolean) => void;
  setIsPaused: (paused: boolean) => void;
  setSpeed: (speed: number) => void;
  updateNode: (row: number, col: number, type: NodeType) => void;
  resetGrid: (rows: number, cols: number) => void;
}

const createInitialGrid = (
  rows: number,
  cols: number,
  startNode?: GridNode | null,
  endNode?: GridNode | null
): { grid: GridNode[][]; start: GridNode; end: GridNode } => {
  const grid: GridNode[][] = [];
  for (let row = 0; row < rows; row++) {
    const currentRow: GridNode[] = [];
    for (let col = 0; col < cols; col++) {
      let type: NodeType = "empty";
      if (row === 0 && col === 0) {
        type = "start";
      } else if (row === rows - 1 && col === cols - 1) {
        type = "end";
      }
      
      currentRow.push({
        row,
        col,
        type,
        distance: Infinity,
        previous: null,
        isVisited: false,
        isPath: false,
      });
    }
    grid.push(currentRow);
  }
  
  const start = grid[0][0];
  const end = grid[rows - 1][cols - 1];
  return { grid, start, end };
};

const initialGrid = createInitialGrid(20, 40);

export const useAlgorithmStore = create<AlgorithmState>((set) => ({
  selectedAlgorithm: "astar",
  grid: initialGrid.grid,
  startNode: initialGrid.start,
  endNode: initialGrid.end,
  isRunning: false,
  isPaused: false,
  speed: 20,
  heuristic: "manhattan",
  setHeuristic: (heuristic) => set({ heuristic }),
  setSelectedAlgorithm: (algorithm) => set({ selectedAlgorithm: algorithm }),
  setGrid: (grid) => set({ grid }),
  setStartNode: (node) => set({ startNode: node }),
  setEndNode: (node) => set({ endNode: node }),
  setIsRunning: (running) => set({ isRunning: running }),
  setIsPaused: (paused) => set({ isPaused: paused }),
  setSpeed: (speed) => set({ speed }),
  updateNode: (row, col, type) =>
    set((state) => {
      const newGrid = state.grid.map((r) => [...r]);
      const node = newGrid[row][col];
      
      // Clear previous start/end node references if changing type
      if (node.type === "start" && type !== "start") {
        newGrid[row][col] = { ...node, type };
        return { grid: newGrid, startNode: null };
      }
      if (node.type === "end" && type !== "end") {
        newGrid[row][col] = { ...node, type };
        return { grid: newGrid, endNode: null };
      }
      
      // Set new start/end node
      newGrid[row][col] = { ...node, type };
      const updatedNode = newGrid[row][col];
      
      if (type === "start") {
        return { grid: newGrid, startNode: updatedNode };
      }
      if (type === "end") {
        return { grid: newGrid, endNode: updatedNode };
      }
      
      return { grid: newGrid };
    }),
  resetGrid: (rows, cols) => {
    const { grid, start, end } = createInitialGrid(rows, cols);
    set({
      grid,
      startNode: start,
      endNode: end,
    });
  },
}));

