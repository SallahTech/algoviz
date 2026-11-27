"use client";
import type { HeuristicType } from "@/lib/types";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { useGridStore } from "@/lib/store/gridStore";
import { useAlgorithmStore } from "@/lib/store/algorithmStore";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { CustomScenarios } from "@/components/premium/CustomScenarios";
import { ExportFeatures } from "@/components/premium/ExportFeatures";
import { useFeatureFlags } from "@/lib/store/featureFlags";

interface ControlPanelProps {
  onRun: () => void;
  isRunning: boolean;
}

export function ControlPanel({ onRun, isRunning }: ControlPanelProps) {
  const { rows, cols, setDimensions, generateRandomMaze, clearWalls, resetGrid } = useGridStore();
  const { selectedAlgorithm, setSelectedAlgorithm, speed, setSpeed, heuristic, setHeuristic } = useAlgorithmStore();
  const { enableCustomScenarios, enableAdvancedAlgorithms, enableExportFeatures } = useFeatureFlags();

  const speedPresets = [
    { label: "0.5x", value: 0.5 },
    { label: "1x", value: 1 },
    { label: "2x", value: 2 },
    { label: "5x", value: 5 },
  ];

  const mazePatterns = [
    { label: "Random", value: "random" },
    { label: "Recursive Division", value: "recursive" },
    { label: "Prim's Algorithm", value: "prims" },
  ];

  return (
    <div className="p-4 space-y-4">
      <Card className="backdrop-blur-xl bg-card/50 dark:bg-white/5 border-border">
        <CardHeader>
          <CardTitle className="text-foreground">Algorithm</CardTitle>
          <CardDescription className="text-muted-foreground">Select pathfinding algorithm</CardDescription>
        </CardHeader>
        <CardContent>
          <Select
            value={selectedAlgorithm}
            onValueChange={(v) => setSelectedAlgorithm(v as any)}
            disabled={isRunning}
          >
            <SelectTrigger className="bg-background dark:bg-white/5 border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="astar">A* Search</SelectItem>
              <SelectItem value="dijkstra">Dijkstra's</SelectItem>
              <SelectItem value="bfs">Breadth-First Search</SelectItem>
              <SelectItem value="dfs">Depth-First Search</SelectItem>
              {enableAdvancedAlgorithms && (
                <SelectItem value="bidirectional">Bidirectional Search (Premium)</SelectItem>
              )}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="backdrop-blur-xl bg-card/50 dark:bg-white/5 border-border">
        <CardHeader>
          <CardTitle className="text-foreground">Grid Size</CardTitle>
          <CardDescription className="text-muted-foreground">Adjust grid dimensions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Rows: {rows}</Label>
            <Slider
              value={[rows]}
              onValueChange={([v]) => setDimensions(v, cols)}
              min={10}
              max={50}
              step={5}
              disabled={isRunning}
            />
          </div>
          <div className="space-y-2">
            <Label>Columns: {cols}</Label>
            <Slider
              value={[cols]}
              onValueChange={([v]) => setDimensions(rows, v)}
              min={10}
              max={80}
              step={5}
              disabled={isRunning}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="backdrop-blur-xl bg-card/50 dark:bg-white/5 border-border">
        <CardHeader>
          <CardTitle className="text-foreground">Animation Speed</CardTitle>
          <CardDescription className="text-muted-foreground">Control playback speed</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Speed: {speed}ms</Label>
            <Slider
              value={[speed]}
              onValueChange={([v]) => setSpeed(v)}
              min={10}
              max={500}
              step={10}
              aria-label="Delay between steps in milliseconds"
            />
          </div>
          <div className="flex gap-2">
            {speedPresets.map((preset) => (
              <Button
                key={preset.value}
                variant="outline"
                size="sm"
                onClick={() => setSpeed(Math.round(50 / preset.value))}
                className="flex-1 text-foreground border-border hover:bg-accent"
              >
                {preset.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="backdrop-blur-xl bg-card/50 dark:bg-white/5 border-border">
        <CardHeader>
          <CardTitle className="text-foreground">Maze Generation</CardTitle>
          <CardDescription className="text-muted-foreground">Generate different maze patterns</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Select defaultValue="random" disabled={isRunning}>
            <SelectTrigger className="bg-background dark:bg-white/5 border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {mazePatterns.map((pattern) => (
                <SelectItem key={pattern.value} value={pattern.value}>
                  {pattern.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                generateRandomMaze(0.3);
                toast.success("Random maze generated");
              }}
              disabled={isRunning}
              className="flex-1 text-foreground border-border hover:bg-accent"
            >
              Generate
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                clearWalls();
                toast.success("Walls cleared");
              }}
              disabled={isRunning}
              className="flex-1 text-foreground border-border hover:bg-accent"
            >
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      {selectedAlgorithm === "astar" && (
        <Card className="backdrop-blur-xl bg-card/50 dark:bg-white/5 border-border">
          <CardHeader>
            <CardTitle className="text-foreground">A* Heuristic</CardTitle>
            <CardDescription className="text-muted-foreground">Select heuristic function</CardDescription>
          </CardHeader>
          <CardContent>
            <Select value={heuristic} onValueChange={(v) => setHeuristic(v as HeuristicType)} disabled={isRunning}>
              <SelectTrigger className="bg-background dark:bg-white/5 border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="manhattan">Manhattan Distance</SelectItem>
                <SelectItem value="euclidean">Euclidean Distance</SelectItem>
                <SelectItem value="diagonal">Diagonal Distance</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      )}

      <Separator className="bg-white/10" />

      {/* Premium: Custom Scenarios */}
      {enableCustomScenarios && (
        <>
          <CustomScenarios />
          <Separator className="bg-white/10" />
        </>
      )}

      {/* Premium: Export Features */}
      {enableExportFeatures && (
        <>
          <ExportFeatures />
          <Separator className="bg-white/10" />
        </>
      )}

      <div className="space-y-2">
        <Button
          onClick={onRun}
          disabled={isRunning}
          className="w-full bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white"
        >
          Run Algorithm
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            resetGrid();
            toast.success("Grid reset");
          }}
          disabled={isRunning}
          className="w-full text-foreground border-border hover:bg-accent"
        >
          Reset Grid
        </Button>
      </div>
    </div>
  );
}

