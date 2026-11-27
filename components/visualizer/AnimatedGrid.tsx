"use client";

import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { useGridStore } from "@/lib/store/gridStore";
import { AnimatedCell } from "./AnimatedCell";
import { AlgorithmStep, GridNode, CellState } from "@/lib/types";
import { AnimationController } from "@/lib/animationController";

interface AnimatedGridProps {
  controller: AnimationController | null;
  currentStep: AlgorithmStep | null;
  className?: string;
}

/**
 * AnimatedGrid - Grid visualization with smooth animations
 * 
 * Integrates with AnimationController to provide:
 * - Smooth cell state transitions
 * - Pulse animations for visited cells
 * - Path drawing effects
 * - Current node highlighting
 */
export function AnimatedGrid({
  controller,
  currentStep,
  className = "",
}: AnimatedGridProps) {
  const { grid, rows, cols, cellSize, isRunning, setCell, setStartPos, setEndPos, startPos, endPos } = useGridStore();
  const [visitedSet, setVisitedSet] = useState<Set<string>>(new Set());
  const [pathSet, setPathSet] = useState<Set<string>>(new Set());
  const [currentNode, setCurrentNode] = useState<GridNode | null>(null);
  const [newlyVisited, setNewlyVisited] = useState<Set<string>>(new Set());
  const [newlyPath, setNewlyPath] = useState<Set<string>>(new Set());
  const [isDragging, setIsDragging] = useState(false);
  const [dragState, setDragState] = useState<CellState | null>(null);
  const [draggedNode, setDraggedNode] = useState<{ type: "start" | "end"; row: number; col: number } | null>(null);

  // Previous sets live in refs so this effect only re-runs when the step changes.
  // (Keeping them in the dependency list caused an infinite render loop.)
  const prevVisitedRef = useRef<Set<string>>(new Set());
  const prevPathRef = useRef<Set<string>>(new Set());

  // Track cell states from algorithm steps
  useEffect(() => {
    if (!currentStep) {
      prevVisitedRef.current = new Set();
      prevPathRef.current = new Set();
      setVisitedSet(new Set());
      setPathSet(new Set());
      setCurrentNode(null);
      setNewlyVisited(new Set());
      setNewlyPath(new Set());
      return;
    }

    const newVisitedSet = new Set<string>();
    currentStep.visited.forEach((node) => newVisitedSet.add(`${node.row},${node.col}`));

    const newNewlyVisited = new Set<string>();
    newVisitedSet.forEach((key) => {
      if (!prevVisitedRef.current.has(key)) newNewlyVisited.add(key);
    });

    const newPathSet = new Set<string>();
    const newNewlyPath = new Set<string>();
    currentStep.path.forEach((node) => {
      const key = `${node.row},${node.col}`;
      newPathSet.add(key);
      if (!prevPathRef.current.has(key)) newNewlyPath.add(key);
    });

    prevVisitedRef.current = newVisitedSet;
    prevPathRef.current = newPathSet;
    setVisitedSet(newVisitedSet);
    setPathSet(newPathSet);
    setCurrentNode(currentStep.current);
    setNewlyVisited(newNewlyVisited);
    setNewlyPath(newNewlyPath);

    if (newNewlyVisited.size > 0) {
      const timer = setTimeout(() => setNewlyVisited(new Set()), 600);
      return () => clearTimeout(timer);
    }
  }, [currentStep]);

  // Fit cells to the space available instead of a fixed 20px + 4px gap,
  // which overflowed most laptop screens.
  const containerRef = useRef<HTMLDivElement>(null);
  const [fitSize, setFitSize] = useState(cellSize);
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const GAP = 1;
    const measure = () => {
      const { width, height } = el.getBoundingClientRect();
      const w = (width - GAP * (cols - 1)) / cols;
      const h = (height - GAP * (rows - 1)) / rows;
      const size = Math.floor(Math.min(w, h, cellSize + 8));
      setFitSize(Math.max(6, size));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [rows, cols, cellSize]);

  // Memoize cell rendering data
  const cellData = useMemo(() => {
    const cells: Array<{
      node: GridNode;
      isVisited: boolean;
      isPath: boolean;
      isCurrent: boolean;
      isNewlyVisited: boolean;
      isNewlyPath: boolean;
    }> = [];

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const cellState = grid[row]?.[col];
        if (cellState === undefined) continue;

        // Convert CellState to GridNode format
        const node: GridNode = {
          row,
          col,
          type: cellState,
          distance: Infinity,
          previous: null,
          isVisited: false,
          isPath: false,
        };

        const key = `${row},${col}`;
        const isVisited = visitedSet.has(key);
        const isPath = pathSet.has(key);
        const isCurrent =
          currentNode?.row === row && currentNode?.col === col;
        const isNewlyVisited = newlyVisited.has(key);
        const isNewlyPath = newlyPath.has(key);

        cells.push({
          node,
          isVisited,
          isPath,
          isCurrent,
          isNewlyVisited,
          isNewlyPath,
        });
      }
    }

    return cells;
  }, [
    grid,
    rows,
    cols,
    visitedSet,
    pathSet,
    currentNode,
    newlyVisited,
    newlyPath,
  ]);

  const handleCellClick = useCallback((row: number, col: number, e: React.MouseEvent) => {
    if (isRunning) return;
    
    const cellState = grid[row]?.[col];
    if (!cellState) return;

    // Right click: set start/end
    if (e.button === 2 || e.ctrlKey || e.metaKey) {
      e.preventDefault();
      if (cellState !== "start" && cellState !== "end") {
        const { startPos, endPos } = useGridStore.getState();
        if (!startPos) {
          setStartPos(row, col);
        } else if (!endPos) {
          setEndPos(row, col);
        } else {
          // Replace closest start or end
          if (
            Math.abs(row - startPos.row) + Math.abs(col - startPos.col) <
            Math.abs(row - endPos.row) + Math.abs(col - endPos.col)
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
    if (cellState === "start" || cellState === "end") {
      setIsDragging(true);
      setDraggedNode({ type: cellState, row, col });
      return;
    }

    // Left click: draw/erase walls
    setIsDragging(true);
    if (cellState === "wall") {
      setDragState("empty");
      setCell(row, col, "empty");
    } else {
      setDragState("wall");
      setCell(row, col, "wall");
    }
  }, [isRunning, grid, setCell, setStartPos, setEndPos]);

  const handleCellMouseEnter = useCallback((row: number, col: number) => {
    if (isDragging && !isRunning) {
      const cellState = grid[row]?.[col];
      
      // If dragging start/end node, move it
      if (draggedNode) {
        // Only move if the target cell is empty (not a wall, start, or end)
        // Also check that we're not trying to move to the same position
        const currentPos = draggedNode.type === "start" ? startPos : endPos;
        const isSamePosition = currentPos && currentPos.row === row && currentPos.col === col;
        
        if (cellState === "empty" && !isSamePosition) {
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
      if (dragState === "wall" && cellState !== "start" && cellState !== "end" && cellState !== "wall") {
        setCell(row, col, "wall");
      } else if (dragState === "empty" && cellState === "wall") {
        setCell(row, col, "empty");
      }
    }
  }, [isDragging, dragState, draggedNode, isRunning, grid, setCell, setStartPos, setEndPos, startPos, endPos]);

  const handleMouseUp = useCallback(() => {
    if (draggedNode) {
      // Ensure the dragged node is properly placed
      const currentState = grid[draggedNode.row]?.[draggedNode.col];
      if (currentState === draggedNode.type) {
        // Node is already in place, nothing to do
      }
    }
    setIsDragging(false);
    setDragState(null);
    setDraggedNode(null);
  }, [draggedNode, grid]);

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
  }, []);

  return (
    <div 
      ref={containerRef}
      className={`flex h-full w-full items-center justify-center ${className}`}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onContextMenu={handleContextMenu}
      role="grid"
      aria-label={`Pathfinding grid, ${rows} rows by ${cols} columns`}
    >
      <div
        className="grid select-none"
        style={{
          gap: "1px",
          gridTemplateColumns: `repeat(${cols}, ${fitSize}px)`,
          gridTemplateRows: `repeat(${rows}, ${fitSize}px)`,
        }}
      >
        {cellData.map(({ node, isVisited, isPath, isCurrent, isNewlyVisited, isNewlyPath }) => {
          const isStartOrEnd = node.type === "start" || node.type === "end";
          const isDraggingThis = draggedNode && draggedNode.row === node.row && draggedNode.col === node.col;
          
          return (
            <div
              key={`${node.row}-${node.col}`}
              onMouseDown={(e) => handleCellClick(node.row, node.col, e)}
              onMouseEnter={() => handleCellMouseEnter(node.row, node.col)}
              className={isStartOrEnd ? "cursor-move" : "cursor-crosshair"}
              style={{
                opacity: isDraggingThis ? 0.5 : 1,
                transition: isDraggingThis ? "opacity 0.2s" : "none",
              }}
            >
              <AnimatedCell
                node={node}
                cellSize={fitSize}
                isVisited={isVisited}
                isPath={isPath}
                isCurrent={isCurrent}
                isNewlyVisited={isNewlyVisited}
                isNewlyPath={isNewlyPath}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

