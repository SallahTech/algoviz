"use client";

import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlgorithmType } from "@/lib/types";
import { Play, Pause, Square, RotateCcw } from "lucide-react";

interface AlgorithmControlsProps {
  selectedAlgorithm: AlgorithmType;
  onAlgorithmChange: (algorithm: AlgorithmType) => void;
  speed: number;
  onSpeedChange: (speed: number) => void;
  isRunning: boolean;
  isPaused: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onClear: () => void;
}

export function AlgorithmControls({
  selectedAlgorithm,
  onAlgorithmChange,
  speed,
  onSpeedChange,
  isRunning,
  isPaused,
  onStart,
  onPause,
  onReset,
  onClear,
}: AlgorithmControlsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Algorithm Controls</CardTitle>
        <CardDescription>Configure and control algorithm execution</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Algorithm</label>
          <Select
            value={selectedAlgorithm}
            onValueChange={(value) => onAlgorithmChange(value as AlgorithmType)}
            disabled={isRunning}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="astar">A* Search</SelectItem>
              <SelectItem value="bfs">Breadth-First Search</SelectItem>
              <SelectItem value="dfs">Depth-First Search</SelectItem>
              <SelectItem value="dijkstra">Dijkstra&apos;s Algorithm</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Speed: {speed}ms</label>
          <Slider
            value={[speed]}
            onValueChange={([value]) => onSpeedChange(value)}
            min={10}
            max={500}
            step={10}
            disabled={isRunning}
          />
        </div>

        <div className="flex gap-2">
          <Button
            onClick={isRunning && !isPaused ? onPause : onStart}
            disabled={isRunning && isPaused}
            className="flex-1"
          >
            {isRunning && !isPaused ? (
              <>
                <Pause className="mr-2 h-4 w-4" />
                Pause
              </>
            ) : (
              <>
                <Play className="mr-2 h-4 w-4" />
                Start
              </>
            )}
          </Button>
          <Button
            onClick={onReset}
            variant="outline"
            className="flex-1"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset
          </Button>
          <Button
            onClick={onClear}
            variant="outline"
            className="flex-1"
            disabled={isRunning}
          >
            <Square className="mr-2 h-4 w-4" />
            Clear
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

