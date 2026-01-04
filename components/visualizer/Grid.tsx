"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useGridStore } from "@/lib/store/gridStore";
import { CellState } from "@/lib/types";

interface GridProps {
  className?: string;
}

// Modern, vibrant color palette
const CELL_COLORS: Record<CellState, string> = {
  empty: "#ffffff",
  wall: "#1a1a2e",
  start: "#00d4aa",
  end: "#ff6b6b",
  visited: "#4ecdc4",
  path: "#ffe66d",
  current: "#ff3838",
};

// Gradient colors for smooth transitions
const CELL_GRADIENTS: Record<CellState, { start: string; end: string }> = {
  empty: { start: "#ffffff", end: "#f8f9fa" },
  wall: { start: "#1a1a2e", end: "#16213e" },
  start: { start: "#00d4aa", end: "#00b894" },
  end: { start: "#ff6b6b", end: "#ee5a6f" },
  visited: { start: "#4ecdc4", end: "#44a08d" },
  path: { start: "#ffe66d", end: "#ffd93d" },
  current: { start: "#ff3838", end: "#ff6b6b" },
};

export function Grid({ className = "" }: GridProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const [hoveredCell, setHoveredCell] = useState<{
    row: number;
    col: number;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragState, setDragState] = useState<CellState | null>(null);
  const [draggedNode, setDraggedNode] = useState<{ type: "start" | "end"; row: number; col: number } | null>(null);

  const {
    rows,
    cols,
    cellSize,
    grid,
    isDrawing,
    isErasing,
    isRunning,
    setCell,
    setStartPos,
    setEndPos,
    setDrawing,
  } = useGridStore();

  // Get cell coordinates from mouse position
  const getCellFromMouse = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement> | MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return null;

      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const col = Math.floor(x / cellSize);
      const row = Math.floor(y / cellSize);

      if (row >= 0 && row < rows && col >= 0 && col < cols) {
        return { row, col };
      }
      return null;
    },
    [cellSize, rows, cols]
  );

  // Draw a single cell with gradient
  const drawCell = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      row: number,
      col: number,
      state: CellState,
      isHovered: boolean = false
    ) => {
      const x = col * cellSize;
      const y = row * cellSize;
      const gradient = CELL_GRADIENTS[state];

      // Create gradient
      const cellGradient = ctx.createLinearGradient(x, y, x + cellSize, y + cellSize);
      cellGradient.addColorStop(0, gradient.start);
      cellGradient.addColorStop(1, gradient.end);

      // Draw cell
      ctx.fillStyle = cellGradient;
      ctx.fillRect(x, y, cellSize, cellSize);

      // Draw border
      ctx.strokeStyle = state === "wall" ? "#0f0f1e" : "#e0e0e0";
      ctx.lineWidth = 0.5;
      ctx.strokeRect(x, y, cellSize, cellSize);

      // Hover effect
      if (isHovered && !isRunning) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.1)";
        ctx.fillRect(x, y, cellSize, cellSize);
      }

      // Special rendering for start/end
      if (state === "start" || state === "end") {
        ctx.fillStyle = "#ffffff";
        ctx.font = `${cellSize * 0.6}px Arial`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(
          state === "start" ? "S" : "E",
          x + cellSize / 2,
          y + cellSize / 2
        );
      }
    },
    [cellSize, isRunning]
  );

  // Render the entire grid
  const renderGrid = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw all cells
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const state = grid[row]?.[col] || "empty";
        const isHovered =
          hoveredCell?.row === row && hoveredCell?.col === col;
        drawCell(ctx, row, col, state, isHovered);
      }
    }
  }, [grid, rows, cols, hoveredCell, drawCell]);

  // Animation loop
  useEffect(() => {
    const animate = () => {
      renderGrid();
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [renderGrid]);

  // Update canvas size
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const displayWidth = cols * cellSize;
    const displayHeight = rows * cellSize;

    canvas.width = displayWidth * dpr;
    canvas.height = displayHeight * dpr;

    canvas.style.width = `${displayWidth}px`;
    canvas.style.height = `${displayHeight}px`;

    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.scale(dpr, dpr);
    }

    renderGrid();
  }, [rows, cols, cellSize, renderGrid]);

  // Mouse event handlers
  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (isRunning) return;

      const cell = getCellFromMouse(e);
      if (!cell) return;

      const { row, col } = cell;
      const currentState = grid[row]?.[col] || "empty";

      // Right click: set start/end
      if (e.button === 2) {
        e.preventDefault();
        if (currentState !== "start" && currentState !== "end") {
          // Toggle between start and end
          if (!useGridStore.getState().startPos) {
            setStartPos(row, col);
          } else if (!useGridStore.getState().endPos) {
            setEndPos(row, col);
          } else {
            // Replace start or end
            const { startPos, endPos } = useGridStore.getState();
            if (
              Math.abs(row - startPos!.row) + Math.abs(col - startPos!.col) <
              Math.abs(row - endPos!.row) + Math.abs(col - endPos!.col)
            ) {
              setStartPos(row, col);
            } else {
              setEndPos(row, col);
            }
          }
        }
        return;
      }

      // Check if clicking on start/end node - initiate drag
      if (currentState === "start" || currentState === "end") {
        setIsDragging(true);
        setDraggedNode({ type: currentState, row, col });
        return;
      }

      // Left click: draw/erase walls
      setIsDragging(true);
      if (currentState === "wall") {
        setDragState("empty");
        setDrawing(true, true);
        setCell(row, col, "empty");
      } else {
        setDragState("wall");
        setDrawing(true, false);
        setCell(row, col, "wall");
      }
    },
    [isRunning, grid, getCellFromMouse, setCell, setStartPos, setEndPos, setDrawing]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement> | MouseEvent) => {
      const cell = getCellFromMouse(e);
      setHoveredCell(cell);

      // Update cursor style
      const canvas = canvasRef.current;
      if (canvas && cell && !isRunning) {
        const cellState = grid[cell.row]?.[cell.col] || "empty";
        if (cellState === "start" || cellState === "end") {
          canvas.style.cursor = "move";
        } else {
          canvas.style.cursor = "crosshair";
        }
      }

      if (isDragging && cell && !isRunning) {
        const { row, col } = cell;
        const currentState = grid[row]?.[col] || "empty";

        // If dragging start/end node, move it
        if (draggedNode) {
          // Only move if the target cell is empty
          // Also check that we're not trying to move to the same position
          const { startPos, endPos } = useGridStore.getState();
          const currentPos = draggedNode.type === "start" ? startPos : endPos;
          const isSamePosition = currentPos && currentPos.row === row && currentPos.col === col;
          
          if (currentState === "empty" && !isSamePosition) {
            // setStartPos and setEndPos already handle clearing old position and setting new one
            if (draggedNode.type === "start") {
              setStartPos(row, col);
            } else {
              setEndPos(row, col);
            }
          }
          return;
        }

        // Otherwise, handle wall drawing/erasing
        if (dragState === "wall" && currentState !== "start" && currentState !== "end" && currentState !== "wall") {
          setCell(row, col, "wall");
        } else if (dragState === "empty" && currentState === "wall") {
          setCell(row, col, "empty");
        }
      }
    },
    [isDragging, dragState, draggedNode, isRunning, grid, getCellFromMouse, setCell, setStartPos, setEndPos]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setDragState(null);
    setDraggedNode(null);
    setDrawing(false, false);
  }, [setDrawing]);

  const handleMouseLeave = useCallback(() => {
    setHoveredCell(null);
    handleMouseUp();
  }, [handleMouseUp]);

  // Keyboard shortcuts are handled by useKeyboardShortcuts hook in the page component

  // Prevent context menu on right click
  const handleContextMenu = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
  }, []);

  return (
    <div className={`relative ${className}`}>
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        onContextMenu={handleContextMenu}
        className="cursor-crosshair border border-border rounded-lg shadow-lg"
        style={{ imageRendering: "pixelated" }}
      />
      {hoveredCell && !isRunning && (
        <div
          className="absolute bg-popover text-popover-foreground px-2 py-1 rounded text-xs pointer-events-none z-10 shadow-lg border border-border"
          style={{
            left: `${hoveredCell.col * cellSize + cellSize / 2}px`,
            top: `${hoveredCell.row * cellSize - 25}px`,
            transform: "translateX(-50%)",
          }}
        >
          ({hoveredCell.row}, {hoveredCell.col})
        </div>
      )}
    </div>
  );
}

