"use client";

import { GridNode } from "@/lib/types";
import { motion } from "framer-motion";

interface GridVisualizerProps {
  grid: GridNode[][];
  onNodeClick?: (node: GridNode) => void;
  onNodeDrag?: (node: GridNode) => void;
}

export function GridVisualizer({
  grid,
  onNodeClick,
  onNodeDrag,
}: GridVisualizerProps) {
  const getNodeColor = (node: GridNode): string => {
    switch (node.type) {
      case "start":
        return "bg-green-500";
      case "end":
        return "bg-red-500";
      case "wall":
        return "bg-gray-800";
      case "visited":
        return "bg-blue-400";
      case "path":
        return "bg-yellow-400";
      default:
        return "bg-white border border-gray-300";
    }
  };

  return (
    <div className="flex flex-col items-center gap-1 p-4">
      {grid.map((row, rowIndex) => (
        <div key={rowIndex} className="flex gap-1">
          {row.map((node, colIndex) => (
            <motion.div
              key={`${rowIndex}-${colIndex}`}
              className={`w-6 h-6 ${getNodeColor(node)} rounded-sm cursor-pointer transition-colors`}
              onClick={() => onNodeClick?.(node)}
              onDragStart={() => onNodeDrag?.(node)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              animate={{
                backgroundColor: getNodeColor(node).includes("bg-")
                  ? undefined
                  : "rgb(255, 255, 255)",
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

