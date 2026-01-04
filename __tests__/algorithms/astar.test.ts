import { aStar } from "@/lib/algorithms/astar";
import { GridNode } from "@/lib/types";

describe("A* Algorithm", () => {
  const createGrid = (rows: number, cols: number): GridNode[][] => {
    const grid: GridNode[][] = [];
    for (let row = 0; row < rows; row++) {
      grid[row] = [];
      for (let col = 0; col < cols; col++) {
        grid[row][col] = {
          row,
          col,
          type: "empty",
          distance: Infinity,
          previous: null,
          isVisited: false,
          isPath: false,
        };
      }
    }
    return grid;
  };

  test("should find path in simple grid", () => {
    const grid = createGrid(5, 5);
    const start = grid[0][0];
    const end = grid[4][4];
    start.type = "start";
    end.type = "end";

    const generator = aStar(grid, start, end, "manhattan", false);
    const steps = Array.from(generator);
    const finalStep = steps[steps.length - 1];

    expect(finalStep.foundPath).toBe(true);
    expect(finalStep.path.length).toBeGreaterThan(0);
    expect(finalStep.path[0]).toEqual(start);
    expect(finalStep.path[finalStep.path.length - 1]).toEqual(end);
  });

  test("should handle blocked path", () => {
    const grid = createGrid(5, 5);
    const start = grid[0][0];
    const end = grid[4][4];
    start.type = "start";
    end.type = "end";

    // Block the path
    for (let i = 0; i < 5; i++) {
      grid[2][i].type = "wall";
    }

    const generator = aStar(grid, start, end, "manhattan", false);
    const steps = Array.from(generator);
    const finalStep = steps[steps.length - 1];

    // Should still find a path (going around)
    expect(finalStep.isComplete).toBe(true);
  });

  test("should track metrics correctly", () => {
    const grid = createGrid(10, 10);
    const start = grid[0][0];
    const end = grid[9][9];
    start.type = "start";
    end.type = "end";

    const generator = aStar(grid, start, end, "manhattan", false);
    const steps = Array.from(generator);
    const finalStep = steps[steps.length - 1];

    expect(finalStep.metrics.nodesExplored).toBeGreaterThan(0);
    expect(finalStep.metrics.nodesVisited).toBeGreaterThan(0);
    expect(finalStep.metrics.executionTime).toBeGreaterThanOrEqual(0);
  });
});

