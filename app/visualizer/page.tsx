"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedGrid } from "@/components/visualizer/AnimatedGrid";
import { MetricsDashboard } from "@/components/visualizer/MetricsDashboard";
import { VisualizerNavbar } from "@/components/visualizer/VisualizerNavbar";
import { ControlPanel } from "@/components/visualizer/ControlPanel";
import { KeyboardShortcuts } from "@/components/visualizer/KeyboardShortcuts";
import { TutorialOverlay } from "@/components/visualizer/TutorialOverlay";
import { SettingsDialog } from "@/components/visualizer/SettingsDialog";
import { useGridStore } from "@/lib/store/gridStore";
import { useAlgorithmStore } from "@/lib/store/algorithmStore";
import { useAnimationController, useAlgorithmAnimation } from "@/hooks/useAnimationController";
import { aStar, bfs, dfs, dijkstra, bidirectional } from "@/lib/algorithms";
import { GridNode, AlgorithmType, AlgorithmStep } from "@/lib/types";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { toast } from "sonner";
import { 
  ChevronLeft, 
  ChevronRight, 
  ChevronUp, 
  ChevronDown,
  HelpCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function VisualizerPage() {
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [currentStep, setCurrentStep] = useState<AlgorithmStep | null>(null);
  const [stepHistory, setStepHistory] = useState<AlgorithmStep[]>([]);

  const { grid, startPos, endPos, clearPath, resetGrid, clearWalls, generateRandomMaze, setIsRunning: setGridRunning } = useGridStore();
  const { selectedAlgorithm, setSelectedAlgorithm, speed, heuristic } = useAlgorithmStore();
  const { controller, isReady } = useAnimationController();
  const {
    currentStep: animStep,
    runAlgorithm,
    isRunning,
    hasSteps,
    stop,
    clearSteps,
    pause,
    resume,
    stepForward,
    stepBackward,
  } = useAlgorithmAnimation(controller, setCurrentStep);

  // Apply the speed setting (delay in ms between steps) to playback, live
  useEffect(() => {
    controller?.setBaseDelay(speed);
  }, [controller, speed]);

  // When the grid changes (walls drawn, maze generated, cleared, resized),
  // the previous result no longer applies, so clear it.
  const isRunningRef = useRef(isRunning);
  isRunningRef.current = isRunning;
  useEffect(() => {
    if (isRunningRef.current) return;
    clearSteps();
    setCurrentStep(null);
    setStepHistory([]);
  }, [grid, clearSteps]);

  // Lock grid editing while an animation is playing
  useEffect(() => {
    setGridRunning(isRunning);
  }, [isRunning, setGridRunning]);

  // Start with side panels collapsed on smaller screens so the grid has room
  useEffect(() => {
    const w = window.innerWidth;
    if (w < 1280) setRightPanelOpen(false);
    if (w < 1024) setLeftPanelOpen(false);
  }, []);

  // Check if first visit
  useEffect(() => {
    const hasVisited = localStorage.getItem("hasVisited");
    if (!hasVisited) {
      setShowTutorial(true);
      localStorage.setItem("hasVisited", "true");
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === "?" && !e.ctrlKey && !e.metaKey) {
        setShowShortcuts(true);
      }
      if (e.key === "Escape") {
        setShowShortcuts(false);
        setShowTutorial(false);
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, []);

  const convertGridToNodes = (): { grid: GridNode[][]; start: GridNode; end: GridNode } => {
    const nodeGrid: GridNode[][] = grid.map((row, rowIdx) =>
      row.map((cell, colIdx) => ({
        row: rowIdx,
        col: colIdx,
        type: cell,
        distance: Infinity,
        previous: null,
        isVisited: false,
        isPath: false,
      }))
    );

    const startNode = startPos
      ? nodeGrid[startPos.row][startPos.col]
      : nodeGrid[0][0];
    const endNode = endPos
      ? nodeGrid[endPos.row][endPos.col]
      : nodeGrid[nodeGrid.length - 1][nodeGrid[0].length - 1];

    return { grid: nodeGrid, start: startNode, end: endNode };
  };

  const handleRunAlgorithm = async () => {
    if (!startPos || !endPos) {
      toast.error("Please set start and end points");
      return;
    }

    if (!controller) {
      toast.error("Animation controller not ready");
      return;
    }

    try {
      clearPath();
      setStepHistory([]);
      setCurrentStep(null);

      const { grid: nodeGrid, start, end } = convertGridToNodes();

      if (start.type === "wall" || end.type === "wall") {
        toast.error("Start and end points cannot be walls");
        return;
      }

      let generator;
      switch (selectedAlgorithm) {
        case "astar":
          generator = aStar(nodeGrid, start, end, heuristic, false);
          break;
        case "bfs":
          generator = bfs(nodeGrid, start, end, false);
          break;
        case "dfs":
          generator = dfs(nodeGrid, start, end, false);
          break;
        case "dijkstra":
          generator = dijkstra(nodeGrid, start, end, false);
          break;
        case "bidirectional":
          generator = bidirectional(nodeGrid, start, end, false);
          break;
        default:
          toast.error("Unknown algorithm");
          return;
      }

      const steps = await runAlgorithm(generator);
      if (steps.length === 0) {
        toast.error("No steps generated. Check your grid configuration.");
        return;
      }
      setStepHistory(steps);

      const last = steps[steps.length - 1];
      if (last && last.path.length === 0) {
        toast.warning("No path exists between start and end. Try removing some walls.");
      }
    } catch (error) {
      toast.error("Failed to run algorithm");
      console.error("Algorithm error:", error);
    }
  };

  const handleReset = () => {
    stop();
    setCurrentStep(null);
    clearPath();
  };

  useKeyboardShortcuts({
    onRun: () => (isRunning ? pause() : handleRunAlgorithm()),
    onReset: () => {
      if (isRunning) return;
      resetGrid();
      toast.success("Grid reset");
    },
    onClear: () => {
      if (isRunning) return;
      clearWalls();
      toast.success("Walls cleared");
    },
    onRandomMaze: () => {
      if (isRunning) return;
      generateRandomMaze(0.3);
      toast.success("Random maze generated");
    },
    onStepBackward: () => hasSteps && stepBackward(),
    onStepForward: () => hasSteps && stepForward(),
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-slate-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 text-foreground" id="main-content">
      {/* Navbar */}
      <VisualizerNavbar
        selectedAlgorithm={selectedAlgorithm}
        onAlgorithmChange={setSelectedAlgorithm}
        onRun={handleRunAlgorithm}
        isRunning={isRunning}
        onSettingsClick={() => setShowSettings(true)}
      />

      <div className="relative flex h-[calc(100vh-4rem)]">
        {/* Left Panel - Controls */}
        <AnimatePresence>
          {leftPanelOpen && (
            <motion.div
              initial={{ x: -300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -300, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="w-72 xl:w-80 shrink-0 border-r border-border backdrop-blur-xl bg-card/50 dark:bg-white/5 overflow-y-auto"
            >
              <ControlPanel
                onRun={handleRunAlgorithm}
                isRunning={isRunning}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Toggle Left Panel */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-card/50 dark:bg-white/10 hover:bg-accent border border-border"
          onClick={() => setLeftPanelOpen(!leftPanelOpen)}
          aria-label={leftPanelOpen ? "Hide controls panel" : "Show controls panel"}
        >
          {leftPanelOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </Button>

        {/* Main Content */}
        <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
          {/* Grid Visualization */}
          <div className="flex-1 flex min-h-0 items-stretch justify-center p-3 sm:p-4">
            <Card className="flex-1 min-w-0 min-h-0 backdrop-blur-xl bg-card/50 dark:bg-white/5 border-border p-2 sm:p-3">
              <AnimatedGrid 
                controller={controller}
                currentStep={currentStep || animStep}
              />
            </Card>
          </div>

          {/* Bottom Control Panel */}
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            className="border-t border-border backdrop-blur-xl bg-card/50 dark:bg-white/5 p-4"
          >
            <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              <Button
                onClick={resume}
                disabled={!isReady || !hasSteps || isRunning}
                variant="default"
                className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white"
              >
                {controller?.isAtEnd() && hasSteps ? "Replay" : "Play"}
              </Button>
              <Button
                onClick={pause}
                disabled={!isRunning}
                variant="outline"
                className="border-border bg-card/50 dark:bg-white/5 text-foreground hover:bg-accent"
              >
                Pause
              </Button>
              <Button
                onClick={stepBackward}
                disabled={!hasSteps}
                variant="outline"
                aria-label="Step backward"
                className="border-border bg-card/50 dark:bg-white/5 text-foreground hover:bg-accent"
              >
                ← Step
              </Button>
              <Button
                onClick={stepForward}
                disabled={!hasSteps}
                variant="outline"
                aria-label="Step forward"
                className="border-border bg-card/50 dark:bg-white/5 text-foreground hover:bg-accent"
              >
                Step →
              </Button>
              <Button
                onClick={handleReset}
                disabled={!hasSteps}
                variant="outline"
                className="border-border bg-card/50 dark:bg-white/5 text-foreground hover:bg-accent"
              >
                Reset
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Right Panel - Metrics */}
        <AnimatePresence>
          {rightPanelOpen && (
            <motion.div
              initial={{ x: 300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 300, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="w-80 xl:w-96 shrink-0 border-l border-border backdrop-blur-xl bg-card/50 dark:bg-white/5 overflow-y-auto"
            >
              <MetricsDashboard
                currentStep={currentStep || animStep}
                algorithmType={selectedAlgorithm}
                stepHistory={stepHistory}
                isRunning={isRunning}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Toggle Right Panel */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-card/50 dark:bg-white/10 hover:bg-accent border border-border"
          onClick={() => setRightPanelOpen(!rightPanelOpen)}
          aria-label={rightPanelOpen ? "Hide metrics panel" : "Show metrics panel"}
        >
          {rightPanelOpen ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </Button>
      </div>

      {/* Help Button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed bottom-4 right-4 bg-card/50 dark:bg-white/10 hover:bg-accent border border-border rounded-full"
        onClick={() => setShowShortcuts(true)}
        aria-label="Keyboard shortcuts"
      >
        <HelpCircle className="w-5 h-5" />
      </Button>

      {/* Keyboard Shortcuts Overlay */}
      {showShortcuts && (
        <KeyboardShortcuts onClose={() => setShowShortcuts(false)} />
      )}

      {/* Tutorial Overlay */}
      {showTutorial && (
        <TutorialOverlay onClose={() => setShowTutorial(false)} />
      )}

      {/* Settings Dialog */}
      <SettingsDialog 
        open={showSettings} 
        onOpenChange={setShowSettings} 
      />
    </div>
  );
}

