import { useEffect, useRef, useState, useCallback } from "react";
import {
  AnimationController,
  AnimationState,
  StepCallback,
  CompleteCallback,
} from "@/lib/animationController";
import { AlgorithmStep } from "@/lib/types";

/**
 * Hook for managing animation controller lifecycle
 */
export function useAnimationController() {
  const controllerRef = useRef<AnimationController | null>(null);
  const [state, setState] = useState<AnimationState | null>(null);
  const [controller, setController] = useState<AnimationController | null>(null);

  // Initialize controller
  useEffect(() => {
    const newController = new AnimationController();
    controllerRef.current = newController;
    setController(newController);

    // Update state when controller state changes
    const updateState = () => {
      if (controllerRef.current) {
        setState(controllerRef.current.getState());
      }
    };

    // Subscribe to step updates
    const unsubscribe = newController.onStep(() => {
      updateState();
    });

    updateState();

    return () => {
      unsubscribe();
      newController.destroy();
      controllerRef.current = null;
      setController(null);
    };
  }, []);

  return {
    controller,
    state,
    isReady: controller !== null,
  };
}

/**
 * Hook for running algorithm with animation controller.
 *
 * `isRunning` means "playback is in progress". It used to be set when steps were
 * loaded and only cleared when playback completed, so the Run button stayed
 * disabled forever if the user never pressed Play.
 */
export function useAlgorithmAnimation(
  controller: AnimationController | null,
  onStepUpdate?: (step: AlgorithmStep) => void
) {
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState<AlgorithmStep | null>(null);
  const [hasSteps, setHasSteps] = useState(false);

  // Keep the latest callback in a ref so we subscribe once per controller
  const onStepRef = useRef(onStepUpdate);
  useEffect(() => {
    onStepRef.current = onStepUpdate;
  }, [onStepUpdate]);

  useEffect(() => {
    if (!controller) return;

    const unsubscribeStep = controller.onStep((step) => {
      setCurrentStep(step);
      onStepRef.current?.(step);
    });
    const unsubscribeComplete = controller.onComplete(() => setIsRunning(false));

    return () => {
      unsubscribeStep();
      unsubscribeComplete();
    };
  }, [controller]);

  const runAlgorithm = useCallback(
    async (
      algorithmGenerator: Generator<AlgorithmStep>,
      { autoPlay = true }: { autoPlay?: boolean } = {}
    ): Promise<AlgorithmStep[]> => {
      if (!controller) return [];

      controller.stop();
      const steps: AlgorithmStep[] = [];
      try {
        for (const step of algorithmGenerator) {
          steps.push(step);
        }
      } catch (error) {
        console.error("Error collecting steps:", error);
        setIsRunning(false);
        return [];
      }

      // Algorithms yield a step for every neighbour they check, most of which
      // change nothing on screen. Keep only steps where the visited set or the
      // path changes (plus the final step), so playback time tracks the work
      // that is actually visible. A* on an open grid: ~140 -> ~30 steps.
      const visibleSteps = steps.filter((step, i) => {
        if (i === 0 || i === steps.length - 1 || step.isComplete) return true;
        const prev = steps[i - 1];
        return (
          step.visited.length !== prev.visited.length ||
          step.path.length !== prev.path.length
        );
      });

      controller.loadSteps(visibleSteps);
      setHasSteps(visibleSteps.length > 0);

      if (visibleSteps.length > 0 && autoPlay) {
        setIsRunning(true);
        controller.play();
      } else {
        setIsRunning(false);
      }
      return visibleSteps;
    },
    [controller]
  );

  const stop = useCallback(() => {
    if (!controller) return;
    controller.stop();
    setIsRunning(false);
    setCurrentStep(null);
  }, [controller]);

  // Drop the loaded run entirely (e.g. the grid changed, so it no longer applies)
  const clearSteps = useCallback(() => {
    if (!controller) return;
    controller.stop();
    controller.loadSteps([]);
    setHasSteps(false);
    setIsRunning(false);
    setCurrentStep(null);
  }, [controller]);

  const pause = useCallback(() => {
    if (!controller) return;
    controller.pause();
    setIsRunning(false);
  }, [controller]);

  const resume = useCallback(() => {
    if (!controller || controller.getSteps().length === 0) return;
    // Finished? Start again from the beginning
    if (controller.isAtEnd()) controller.stop();
    setIsRunning(true);
    controller.play();
  }, [controller]);

  const stepForward = useCallback(() => {
    if (!controller) return;
    controller.pause();
    setIsRunning(false);
    controller.stepForward();
  }, [controller]);

  const stepBackward = useCallback(() => {
    if (!controller) return;
    controller.pause();
    setIsRunning(false);
    controller.stepBackward();
  }, [controller]);

  return {
    isRunning,
    hasSteps,
    currentStep,
    runAlgorithm,
    stop,
    clearSteps,
    pause,
    resume,
    stepForward,
    stepBackward,
  };
}
