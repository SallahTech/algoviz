"use client";

import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  FastForward,
  Rewind,
} from "lucide-react";
import { AnimationController, AnimationState } from "@/lib/animationController";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface TimelineProps {
  controller: AnimationController;
  onStepChange?: (stepIndex: number) => void;
}

/**
 * Timeline - Visualization and control for algorithm animation
 * 
 * Features:
 * - Current step / total steps display
 * - Scrubber to jump to any point
 * - Minimap showing overall progress
 * - Playback controls
 */
export function Timeline({ controller, onStepChange }: TimelineProps) {
  const [state, setState] = useState<AnimationState>(controller.getState());
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const updateState = () => {
      setState(controller.getState());
    };

    const unsubscribe = controller.onStep(() => {
      updateState();
      onStepChange?.(controller.getState().currentStep - 1);
    });

    // Update state periodically for smooth UI
    const interval = setInterval(updateState, 16); // ~60fps

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [controller, onStepChange]);

  const handlePlayPause = () => {
    if (state.playbackState === "playing") {
      controller.pause();
    } else {
      controller.play();
    }
  };

  const handleStepForward = () => {
    controller.stepForward();
  };

  const handleStepBackward = () => {
    controller.stepBackward();
  };

  const handleJumpToStart = () => {
    controller.jumpToStep(0);
  };

  const handleJumpToEnd = () => {
    controller.jumpToStep(state.totalSteps - 1);
  };

  const handleSliderChange = (value: number[]) => {
    const stepIndex = value[0] - 1;
    controller.jumpToStep(stepIndex);
    setIsDragging(true);
  };

  const handleSliderCommit = () => {
    setIsDragging(false);
  };

  const progress = state.totalSteps > 0 ? (state.currentStep / state.totalSteps) * 100 : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-white">Animation Timeline</CardTitle>
        <CardDescription className="text-slate-300">
          Control algorithm visualization playback
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Step counter */}
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground dark:text-slate-300">
            Step {state.currentStep} of {state.totalSteps}
          </span>
          <span className="text-muted-foreground dark:text-slate-300">
            {state.config.speedMultiplier.toFixed(1)}x speed
          </span>
        </div>

        {/* Scrubber */}
        <div className="space-y-2">
          <Slider
            value={[state.currentStep]}
            onValueChange={handleSliderChange}
            onValueCommit={handleSliderCommit}
            min={1}
            max={Math.max(1, state.totalSteps)}
            step={1}
            disabled={state.totalSteps === 0}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground dark:text-slate-300">
            <span>Start</span>
            <span>{Math.round(progress)}%</span>
            <span>End</span>
          </div>
        </div>

        {/* Minimap */}
        {state.totalSteps > 0 && (
          <div className="space-y-2">
            <div className="text-xs text-muted-foreground dark:text-slate-300">Progress</div>
            <div className="relative h-2 bg-secondary rounded-full overflow-hidden">
              <motion.div
                className="absolute inset-y-0 left-0 bg-primary rounded-full"
                initial={{ width: "0%" }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.1, ease: "linear" }}
              />
              {/* Markers for key steps */}
              <div className="absolute inset-0 flex">
                {Array.from({ length: Math.min(20, state.totalSteps) }, (_, i) => {
                  const step = Math.floor((i / Math.min(20, state.totalSteps)) * state.totalSteps);
                  const position = (step / state.totalSteps) * 100;
                  return (
                    <div
                      key={i}
                      className="absolute w-px h-full bg-border/50"
                      style={{ left: `${position}%` }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Playback controls */}
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={handleJumpToStart}
            disabled={state.isAtStart || state.totalSteps === 0}
            title="Jump to start"
            className="text-white border-white/20 hover:bg-white/10"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={handleStepBackward}
            disabled={state.isAtStart || state.totalSteps === 0}
            title="Step backward"
            className="text-white border-white/20 hover:bg-white/10"
          >
            <SkipBack className="h-4 w-4" />
          </Button>
          <Button
            variant="default"
            size="icon"
            onClick={handlePlayPause}
            disabled={state.totalSteps === 0}
            title={state.playbackState === "playing" ? "Pause" : "Play"}
            className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white"
          >
            {state.playbackState === "playing" ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={handleStepForward}
            disabled={state.isAtEnd || state.totalSteps === 0}
            title="Step forward"
            className="text-white border-white/20 hover:bg-white/10"
          >
            <SkipForward className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={handleJumpToEnd}
            disabled={state.isAtEnd || state.totalSteps === 0}
            title="Jump to end"
            className="text-white border-white/20 hover:bg-white/10"
          >
            <FastForward className="h-4 w-4" />
          </Button>
        </div>

        {/* Speed control */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground dark:text-slate-300">Speed</span>
            <span className="font-medium dark:text-white">{state.config.speedMultiplier.toFixed(1)}x</span>
          </div>
          <Slider
            value={[state.config.speedMultiplier]}
            onValueChange={([value]) => controller.setSpeed(value)}
            min={0.5}
            max={5}
            step={0.1}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground dark:text-slate-300">
            <span>0.5x</span>
            <span>1x</span>
            <span>5x</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

