"use client";

import { useState, useEffect } from "react";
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

  const { grid, startPos, endPos, clearPath, resetGrid } = useGridStore();
  const { selectedAlgorithm, setSelectedAlgorithm } = useAlgorithmStore();
  const { controller, isReady } = useAnimationController();
  const { currentStep: animStep, runAlgorithm, isRunning } = useAlgorithmAnimation(
    controller,
    (step) => setCurrentStep(step)
  );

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
      // Clear previous path and reset
      clearPath();
      setStepHistory([]);
      setCurrentStep(null);
      controller.stop();
      
      const { grid: nodeGrid, start, end } = convertGridToNodes();

      // Validate start and end are not walls
      if (start.type === "wall" || end.type === "wall") {
        toast.error("Start and end points cannot be walls");
        return;
      }

      let generator;
      switch (selectedAlgorithm) {
        case "astar":
          generator = aStar(nodeGrid, start, end, "manhattan", false);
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

      console.log("Generating algorithm steps...");
      const steps = await runAlgorithm(generator);
      console.log("Steps generated:", steps.length);
      
      if (steps.length === 0) {
        toast.error("No steps generated. Check your grid configuration.");
        return;
      }

      setStepHistory(steps);
      
      // Show first step immediately
      if (steps.length > 0 && controller) {
        controller.jumpToStep(0);
        // Also trigger the step callback manually to update UI
        const firstStep = steps[0];
        if (firstStep) {
          setCurrentStep(firstStep);
        }
      }
      
      toast.success(`${selectedAlgorithm.toUpperCase()} algorithm loaded with ${steps.length} steps! Click Play to start.`);
    } catch (error) {
      toast.error("Failed to run algorithm");
      console.error("Algorithm error:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 from-slate-50 via-slate-100 to-slate-50 text-foreground" id="main-content">
      {/* Navbar */}
      <VisualizerNavbar
        selectedAlgorithm={selectedAlgorithm}
        onAlgorithmChange={setSelectedAlgorithm}
        onRun={handleRunAlgorithm}
        isRunning={isRunning}
        onSettingsClick={() => setShowSettings(true)}
      />

      <div className="flex h-[calc(100vh-4rem)]">
        {/* Left Panel - Controls */}
        <AnimatePresence>
          {leftPanelOpen && (
            <motion.div
              initial={{ x: -300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -300, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="w-80 border-r border-border backdrop-blur-xl bg-card/50 dark:bg-white/5 overflow-y-auto"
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
        >
          {leftPanelOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </Button>

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Grid Visualization */}
          <div className="flex-1 flex items-center justify-center p-4 overflow-auto">
            <Card className="backdrop-blur-xl bg-card/50 dark:bg-white/5 border-border p-4">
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
            <div className="max-w-4xl mx-auto flex items-center justify-center gap-4">
              <Button
                onClick={() => {
                  console.log("Play button clicked");
                  console.log("Controller:", controller);
                  console.log("Steps:", controller?.getSteps().length);
                  controller?.play();
                }}
                disabled={!isReady || !controller || controller.getSteps().length === 0}
                variant="default"
                size="lg"
                className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white"
              >
                Play
              </Button>
              <Button
                onClick={() => controller?.pause()}
                disabled={!isReady || !isRunning}
                variant="outline"
                size="lg"
                className="border-border bg-card/50 dark:bg-white/5 text-foreground hover:bg-accent"
              >
                Pause
              </Button>
              <Button
                onClick={() => controller?.stepForward()}
                disabled={!isReady}
                variant="outline"
                size="lg"
                className="border-border bg-card/50 dark:bg-white/5 text-foreground hover:bg-accent"
              >
                Step →
              </Button>
              <Button
                onClick={() => controller?.stepBackward()}
                disabled={!isReady}
                variant="outline"
                size="lg"
                className="border-border bg-card/50 dark:bg-white/5 text-foreground hover:bg-accent"
              >
                ← Step
              </Button>
              <Button
                onClick={() => controller?.stop()}
                disabled={!isReady}
                variant="outline"
                size="lg"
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
              className="w-96 border-l border-border backdrop-blur-xl bg-card/50 dark:bg-white/5 overflow-y-auto"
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

