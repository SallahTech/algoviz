/**
 * Example usage of AnimationController
 * 
 * This file demonstrates how to integrate the animation system
 * with algorithm generators and visualization components.
 */

import { AnimationController } from "./animationController";
import { aStar, bfs, dfs, dijkstra } from "./algorithms";
import { GridNode, AlgorithmStep } from "./types";

/**
 * Example: Run algorithm with animation
 */
export async function runAlgorithmWithAnimation(
  algorithm: "astar" | "bfs" | "dfs" | "dijkstra",
  grid: GridNode[][],
  start: GridNode,
  end: GridNode
) {
  // Create animation controller
  const controller = new AnimationController();

  // Configure animation
  controller.setSpeed(1.5); // 1.5x speed
  controller.setBaseDelay(50); // 50ms base delay
  controller.setAutoPlay(true);

  // Get algorithm generator
  let generator: Generator<AlgorithmStep>;
  switch (algorithm) {
    case "astar":
      generator = aStar(grid, start, end, "manhattan", false);
      break;
    case "bfs":
      generator = bfs(grid, start, end, false);
      break;
    case "dfs":
      generator = dfs(grid, start, end, false);
      break;
    case "dijkstra":
      generator = dijkstra(grid, start, end, false);
      break;
  }

  // Collect all steps
  const steps: AlgorithmStep[] = [];
  for (const step of generator) {
    steps.push(step);
  }

  // Load steps into controller
  controller.loadSteps(steps);

  // Subscribe to step updates
  controller.onStep((step, index) => {
    console.log(`Step ${index + 1}:`, step);
    // Update visualization here
  });

  // Subscribe to completion
  controller.onComplete(() => {
    console.log("Animation complete!");
  });

  // Start playback
  controller.play();

  // Example: Control playback
  setTimeout(() => controller.pause(), 2000);
  setTimeout(() => controller.play(), 4000);
  setTimeout(() => controller.jumpToStep(10), 6000);
  setTimeout(() => controller.stop(), 8000);

  return controller;
}

/**
 * Example: React component integration
 */
/*
import { useAnimationController, useAlgorithmAnimation } from "@/hooks/useAnimationController";
import { AnimatedGrid } from "@/components/visualizer/AnimatedGrid";
import { Timeline } from "@/components/visualizer/Timeline";
import { aStar } from "@/lib/algorithms";

function AlgorithmVisualizer() {
  const { controller, state, isReady } = useAnimationController();
  const { currentStep, runAlgorithm } = useAlgorithmAnimation(controller);

  const handleRun = async () => {
    const generator = aStar(grid, start, end, "manhattan", false);
    await runAlgorithm(generator);
  };

  return (
    <div>
      <AnimatedGrid controller={controller} currentStep={currentStep} />
      <Timeline controller={controller} />
      <button onClick={handleRun}>Run Algorithm</button>
    </div>
  );
}
*/

