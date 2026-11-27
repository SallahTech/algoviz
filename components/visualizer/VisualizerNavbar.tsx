"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { AlgorithmType } from "@/lib/types";
import { Play, Settings } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

interface VisualizerNavbarProps {
  selectedAlgorithm: AlgorithmType;
  onAlgorithmChange: (algorithm: AlgorithmType) => void;
  onRun: () => void;
  isRunning: boolean;
  onSettingsClick?: () => void;
}

export function VisualizerNavbar({
  selectedAlgorithm,
  onAlgorithmChange,
  onRun,
  isRunning,
  onSettingsClick,
}: VisualizerNavbarProps) {
  return (
    <nav className="h-16 border-b border-border backdrop-blur-xl bg-card/50 dark:bg-white/5 flex items-center justify-between px-4">
      <div className="flex items-center gap-4">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold text-foreground">
          <Image src="/logo-icon.svg" alt="AlgoViz" width={32} height={32} className="w-8 h-8" />
          <span>AlgoViz</span>
        </Link>
        <div className="h-6 w-px bg-border" />
        <Select value={selectedAlgorithm} onValueChange={(v) => onAlgorithmChange(v as AlgorithmType)}>
          <SelectTrigger className="w-48 bg-background dark:bg-white/5 border-border">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="astar">A* Search</SelectItem>
            <SelectItem value="dijkstra">Dijkstra's</SelectItem>
            <SelectItem value="bfs">BFS</SelectItem>
            <SelectItem value="dfs">DFS</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center gap-2">
        <Button
          onClick={onRun}
          disabled={isRunning}
          aria-label="Run algorithm"
          className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white"
        >
          <Play className="w-4 h-4 mr-2" />
          <span className="hidden sm:inline">Run Algorithm</span>
          <span className="sm:hidden">Run</span>
        </Button>
        <Button 
          variant="ghost" 
          size="icon"
          onClick={onSettingsClick}
          aria-label="Settings"
          className="text-foreground hover:bg-accent"
        >
          <Settings className="w-4 h-4" />
        </Button>
      </div>
    </nav>
  );
}

