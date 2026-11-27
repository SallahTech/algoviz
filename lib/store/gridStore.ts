import { create } from "zustand";
import { CellState, TerrainType } from "@/lib/types";

interface GridState {
  rows: number;
  cols: number;
  cellSize: number;
  grid: CellState[][];
  weights: number[][]; // Premium: Weighted graphs
  terrains: (TerrainType | null)[][]; // Premium: Terrain types
  startPos: { row: number; col: number } | null;
  endPos: { row: number; col: number } | null;
  isDrawing: boolean;
  isErasing: boolean;
  isRunning: boolean;
  animationSpeed: number;
  currentCell: { row: number; col: number } | null;
  
  // Actions
  setDimensions: (rows: number, cols: number) => void;
  setCellSize: (size: number) => void;
  setCell: (row: number, col: number, state: CellState) => void;
  setStartPos: (row: number, col: number) => void;
  setEndPos: (row: number, col: number) => void;
  setDrawing: (isDrawing: boolean, isErasing?: boolean) => void;
  setIsRunning: (running: boolean) => void;
  setAnimationSpeed: (speed: number) => void;
  setCurrentCell: (row: number | null, col: number | null) => void;
  clearGrid: () => void;
  clearWalls: () => void;
  clearPath: () => void;
  generateRandomMaze: (density?: number) => void;
  resetGrid: () => void;
  
  // Premium: Weighted graphs
  setWeight: (row: number, col: number, weight: number) => void;
  setTerrain: (row: number, col: number, terrain: TerrainType | null) => void;
  getWeight: (row: number, col: number) => number;
  
  // Premium: Save/Load
  saveGrid: () => string;
  loadGrid: (data: string) => void;
  exportToURL: () => string;
  importFromURL: (url: string) => boolean;
}

// Default start/end sit on the middle row, a fifth in from each side,
// so they are visible on any screen and the first run looks good.
export const defaultEndpoints = (rows: number, cols: number) => {
  const row = Math.floor(rows / 2);
  const inset = Math.max(1, Math.floor(cols / 5));
  return {
    start: { row, col: Math.min(inset, cols - 1) },
    end: { row, col: Math.max(0, cols - 1 - inset) },
  };
};

const createEmptyGrid = (
  rows: number,
  cols: number,
  withStartEnd: boolean = true
): CellState[][] => {
  const grid = Array(rows)
    .fill(null)
    .map(() => Array(cols).fill("empty" as CellState));
  
  if (withStartEnd) {
    const { start, end } = defaultEndpoints(rows, cols);
    grid[start.row][start.col] = "start";
    grid[end.row][end.col] = "end";
  }
  
  return grid;
};

const createEmptyWeights = (rows: number, cols: number): number[][] => {
  return Array(rows).fill(null).map(() => Array(cols).fill(1));
};

const createEmptyTerrains = (rows: number, cols: number): (TerrainType | null)[][] => {
  return Array(rows).fill(null).map(() => Array(cols).fill(null));
};

const initialGrid = createEmptyGrid(30, 45, true);
const initialWeights = createEmptyWeights(30, 45);
const initialTerrains = createEmptyTerrains(30, 45);

export const useGridStore = create<GridState>((set, get) => ({
  rows: 30,
  cols: 45,
  cellSize: 20,
  grid: initialGrid,
  weights: initialWeights,
  terrains: initialTerrains,
  startPos: defaultEndpoints(30, 45).start,
  endPos: defaultEndpoints(30, 45).end,
  isDrawing: false,
  isErasing: false,
  isRunning: false,
  animationSpeed: 10,
  currentCell: null,

  setDimensions: (rows, cols) => {
    const { grid: currentGrid, weights: currentWeights, terrains: currentTerrains, startPos, endPos } = get();
    const newGrid = createEmptyGrid(rows, cols, false);
    const newWeights = createEmptyWeights(rows, cols);
    const newTerrains = createEmptyTerrains(rows, cols);

    // Keep walls, weights and terrain that still fit; start/end are placed below
    const minRows = Math.min(rows, currentGrid.length);
    const minCols = Math.min(cols, currentGrid[0]?.length || 0);
    for (let i = 0; i < minRows; i++) {
      for (let j = 0; j < minCols; j++) {
        const cell = currentGrid[i][j];
        newGrid[i][j] = cell === "start" || cell === "end" ? "empty" : cell;
        newWeights[i][j] = currentWeights[i]?.[j] ?? 1;
        newTerrains[i][j] = currentTerrains[i]?.[j] ?? null;
      }
    }

    const defaults = defaultEndpoints(rows, cols);
    const fits = (p: { row: number; col: number } | null) => !!p && p.row < rows && p.col < cols;
    let start = fits(startPos) ? startPos! : defaults.start;
    let end = fits(endPos) ? endPos! : defaults.end;
    if (start.row === end.row && start.col === end.col) {
      start = defaults.start;
      end = defaults.end;
    }
    newGrid[start.row][start.col] = "start";
    newGrid[end.row][end.col] = "end";

    set({
      rows,
      cols,
      grid: newGrid,
      weights: newWeights,
      terrains: newTerrains,
      startPos: start,
      endPos: end,
    });
  },

  setCellSize: (size) => set({ cellSize: size }),

  setCell: (row, col, state) => {
    const grid = get().grid;
    if (row >= 0 && row < grid.length && col >= 0 && col < grid[0]?.length) {
      const newGrid = grid.map((r) => [...r]);
      
      // Don't allow overwriting start/end unless explicitly setting them
      if (state !== "start" && state !== "end") {
        if (newGrid[row][col] === "start") {
          set({ startPos: null });
        }
        if (newGrid[row][col] === "end") {
          set({ endPos: null });
        }
      }
      
      newGrid[row][col] = state;
      
      if (state === "start") {
        // Clear previous start
        const prevStart = get().startPos;
        if (prevStart) {
          newGrid[prevStart.row][prevStart.col] = "empty";
        }
        set({ startPos: { row, col }, grid: newGrid });
      } else if (state === "end") {
        // Clear previous end
        const prevEnd = get().endPos;
        if (prevEnd) {
          newGrid[prevEnd.row][prevEnd.col] = "empty";
        }
        set({ endPos: { row, col }, grid: newGrid });
      } else {
        set({ grid: newGrid });
      }
    }
  },

  setStartPos: (row, col) => {
    const grid = get().grid;
    if (row >= 0 && row < grid.length && col >= 0 && col < grid[0]?.length) {
      const prevStart = get().startPos;
      const newGrid = grid.map((r) => [...r]);
      
      if (prevStart) {
        newGrid[prevStart.row][prevStart.col] = "empty";
      }
      newGrid[row][col] = "start";
      
      set({ startPos: { row, col }, grid: newGrid });
    }
  },

  setEndPos: (row, col) => {
    const grid = get().grid;
    if (row >= 0 && row < grid.length && col >= 0 && col < grid[0]?.length) {
      const prevEnd = get().endPos;
      const newGrid = grid.map((r) => [...r]);
      
      if (prevEnd) {
        newGrid[prevEnd.row][prevEnd.col] = "empty";
      }
      newGrid[row][col] = "end";
      
      set({ endPos: { row, col }, grid: newGrid });
    }
  },

  setDrawing: (isDrawing, isErasing = false) =>
    set({ isDrawing, isErasing }),

  setIsRunning: (running) => set({ isRunning: running }),

  setAnimationSpeed: (speed) => set({ animationSpeed: speed }),

  setCurrentCell: (row, col) =>
    set({ currentCell: row !== null && col !== null ? { row, col } : null }),

  clearGrid: () => {
    const { rows, cols } = get();
    const newGrid = createEmptyGrid(rows, cols, true);
    set({
      grid: newGrid,
      startPos: defaultEndpoints(rows, cols).start,
      endPos: defaultEndpoints(rows, cols).end,
      currentCell: null,
    });
  },

  clearWalls: () => {
    const grid = get().grid.map((r) =>
      r.map((cell) => (cell === "wall" ? "empty" : cell))
    );
    set({ grid });
  },

  clearPath: () => {
    const grid = get().grid.map((r) =>
      r.map((cell) =>
        cell === "visited" || cell === "path" || cell === "current"
          ? "empty"
          : cell
      )
    );
    set({ grid, currentCell: null });
  },

  generateRandomMaze: (density = 0.3) => {
    const { rows, cols, startPos, endPos } = get();
    const newGrid = createEmptyGrid(rows, cols);
    
    // Fill with random walls based on density
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        if (Math.random() < density) {
          newGrid[row][col] = "wall";
        }
      }
    }
    
    // Ensure start and end are not walls
    if (startPos) {
      newGrid[startPos.row][startPos.col] = "start";
    } else {
      newGrid[0][0] = "start";
    }
    
    if (endPos) {
      newGrid[endPos.row][endPos.col] = "end";
    } else {
      newGrid[rows - 1][cols - 1] = "end";
    }
    
    set({ grid: newGrid });
  },

  resetGrid: () => {
    const { rows, cols } = get();
    const newGrid = createEmptyGrid(rows, cols, true);
    const newWeights = createEmptyWeights(rows, cols);
    const newTerrains = createEmptyTerrains(rows, cols);
    set({
      grid: newGrid,
      weights: newWeights,
      terrains: newTerrains,
      startPos: defaultEndpoints(rows, cols).start,
      endPos: defaultEndpoints(rows, cols).end,
      currentCell: null,
    });
  },

  // Premium: Weighted graphs
  setWeight: (row, col, weight) => {
    const weights = get().weights;
    if (row >= 0 && row < weights.length && col >= 0 && col < weights[0]?.length) {
      const newWeights = weights.map((r) => [...r]);
      newWeights[row][col] = weight;
      set({ weights: newWeights });
    }
  },

  setTerrain: (row, col, terrain) => {
    const terrains = get().terrains;
    if (row >= 0 && row < terrains.length && col >= 0 && col < terrains[0]?.length) {
      const newTerrains = terrains.map((r) => [...r]);
      newTerrains[row][col] = terrain;
      
      // Set weight based on terrain type
      const terrainWeights: Record<TerrainType, number> = {
        grass: 1,
        sand: 2,
        water: 3,
        forest: 4,
        mountain: 5,
      };
      
      if (terrain) {
        get().setWeight(row, col, terrainWeights[terrain]);
      }
      
      set({ terrains: newTerrains });
    }
  },

  getWeight: (row, col) => {
    const weights = get().weights;
    if (row >= 0 && row < weights.length && col >= 0 && col < weights[0]?.length) {
      return weights[row][col] ?? 1;
    }
    return 1;
  },

  // Premium: Save/Load
  saveGrid: () => {
    const state = get();
    const data = {
      rows: state.rows,
      cols: state.cols,
      grid: state.grid,
      weights: state.weights,
      terrains: state.terrains,
      startPos: state.startPos,
      endPos: state.endPos,
      version: "1.0",
    };
    return JSON.stringify(data);
  },

  loadGrid: (data) => {
    try {
      const parsed = JSON.parse(data);
      if (parsed.version === "1.0") {
        set({
          rows: parsed.rows,
          cols: parsed.cols,
          grid: parsed.grid,
          weights: parsed.weights || createEmptyWeights(parsed.rows, parsed.cols),
          terrains: parsed.terrains || createEmptyTerrains(parsed.rows, parsed.cols),
          startPos: parsed.startPos,
          endPos: parsed.endPos,
        });
        return true;
      }
    } catch (e) {
      console.error("Failed to load grid:", e);
    }
    return false;
  },

  exportToURL: () => {
    const data = get().saveGrid();
    return btoa(data);
  },

  importFromURL: (url) => {
    try {
      const data = atob(url);
      get().loadGrid(data);
      return true;
    } catch (e) {
      console.error("Failed to import from URL:", e);
      return false;
    }
  },
}));

