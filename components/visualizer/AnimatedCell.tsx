"use client";

import { motion } from "framer-motion";
import { GridNode } from "@/lib/types";
import { memo, useEffect, useState } from "react";

interface AnimatedCellProps {
  node: GridNode;
  cellSize: number;
  isVisited: boolean;
  isPath: boolean;
  isCurrent: boolean;
  isNewlyVisited?: boolean;
  isNewlyPath?: boolean;
}

/**
 * AnimatedCell - Individual cell with smooth animations
 * 
 * Features:
 * - Pulse animation when visited
 * - Drawing effect for path
 * - Glowing border for current node
 * - Smooth color transitions
 */
function AnimatedCellImpl({
  node,
  cellSize,
  isVisited,
  isPath,
  isCurrent,
  isNewlyVisited = false,
  isNewlyPath = false,
}: AnimatedCellProps) {
  const [showParticles, setShowParticles] = useState(false);

  // Trigger particle effect when path is complete
  useEffect(() => {
    if (isPath && isNewlyPath) {
      setShowParticles(true);
      const timer = setTimeout(() => setShowParticles(false), 1000);
      return () => clearTimeout(timer);
    }
  }, [isPath, isNewlyPath]);

  // Determine cell color based on state
  const getCellColor = (): string => {
    if (node.type === "wall") return "hsl(220, 30%, 15%)";
    if (node.type === "start") return "hsl(165, 100%, 45%)";
    if (node.type === "end") return "hsl(0, 100%, 65%)";
    if (isPath) return "hsl(var(--cell-path))";
    if (isCurrent) return "hsl(var(--cell-current))";
    if (isVisited) return "hsl(var(--cell-visited))";
    return "hsl(var(--cell-empty))";
  };

  // Animation variants
  const cellVariants = {
    initial: { scale: 1, opacity: 1, boxShadow: "0 0 0px rgba(0,0,0,0)" },
    visited: {
      scale: [1, 1.15, 1],
      opacity: [0.8, 1, 1],
      transition: {
        duration: 0.6,
        ease: [0.4, 0, 0.2, 1],
      },
    },
    path: {
      scale: [0.8, 1],
      opacity: [0, 1],
      transition: {
        duration: 0.4,
        ease: [0.4, 0, 0.2, 1],
      },
    },
    // The glow for the current node is drawn by the overlay below. Animating a
    // looping boxShadow here left a stuck outline once the node stopped being current.
    current: { scale: 1, opacity: 1, boxShadow: "0 0 0px rgba(0,0,0,0)" },
  };

  return (
    <motion.div
      className="relative"
      style={{
        width: cellSize,
        height: cellSize,
      }}
      variants={cellVariants}
      initial="initial"
      animate={
        isNewlyPath
          ? "path"
          : isNewlyVisited
          ? "visited"
          : isCurrent
          ? "current"
          : "initial"
      }
    >
      {/* Main cell */}
      <motion.div
        className="absolute inset-0 border border-border/20 rounded-sm"
        style={{
          backgroundColor: getCellColor(),
          transition: "background-color 0.3s ease",
        }}
      />

      {/* Glowing border for current node */}
      {isCurrent && (
        <motion.div
          className="absolute inset-0 rounded-sm pointer-events-none"
          style={{
            boxShadow: "0 0 10px hsl(var(--cell-current) / 0.8)",
            border: "2px solid hsl(var(--cell-current))",
          }}
          animate={{
            boxShadow: [
              "0 0 5px hsl(var(--cell-current) / 0.8)",
              "0 0 20px hsl(var(--cell-current) / 0.8)",
              "0 0 5px hsl(var(--cell-current) / 0.8)",
            ],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      )}

      {/* Start/End labels */}
      {(node.type === "start" || node.type === "end") && (
        <motion.div
          className="absolute inset-0 flex items-center justify-center text-white font-bold text-xs pointer-events-none"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        >
          {node.type === "start" ? "S" : "E"}
        </motion.div>
      )}

      {/* Particle effects for path */}
      {showParticles && isPath && (
        <ParticleEffect cellSize={cellSize} />
      )}
    </motion.div>
  );
}

/**
 * ParticleEffect - Animated particles for path visualization
 */
function ParticleEffect({ cellSize }: { cellSize: number }) {
  const particles = Array.from({ length: 8 }, (_, i) => ({
    id: i,
    angle: (i / 8) * Math.PI * 2,
    distance: cellSize * 0.3,
  }));

  return (
    <>
      {particles.map((particle) => {
        const x = Math.cos(particle.angle) * particle.distance;
        const y = Math.sin(particle.angle) * particle.distance;

        return (
          <motion.div
            key={particle.id}
            className="absolute rounded-full pointer-events-none"
            style={{
              width: 4,
              height: 4,
              backgroundColor: "hsl(var(--particle-color))",
              left: "50%",
              top: "50%",
              x: 0,
              y: 0,
            }}
            animate={{
              x: x,
              y: y,
              scale: [1, 0],
              opacity: [1, 0],
            }}
            transition={{
              duration: 0.8,
              ease: "easeOut",
              delay: particle.id * 0.05,
            }}
          />
        );
      })}
    </>
  );
}


/**
 * Only re-render a cell when something it shows has changed.
 * Without this, every animation step re-rendered all ~1,350 cells.
 */
export const AnimatedCell = memo(AnimatedCellImpl, (prev, next) =>
  prev.node.type === next.node.type &&
  prev.node.row === next.node.row &&
  prev.node.col === next.node.col &&
  prev.cellSize === next.cellSize &&
  prev.isVisited === next.isVisited &&
  prev.isPath === next.isPath &&
  prev.isCurrent === next.isCurrent &&
  prev.isNewlyVisited === next.isNewlyVisited &&
  prev.isNewlyPath === next.isNewlyPath
);
