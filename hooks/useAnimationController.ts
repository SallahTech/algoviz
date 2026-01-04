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
 * Hook for running algorithm with animation controller
 */
export function useAlgorithmAnimation(
  controller: AnimationController | null,
  onStepUpdate?: (step: AlgorithmStep) => void
) {
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState<AlgorithmStep | null>(null);

  useEffect(() => {
    if (!controller) return;

    const handleStep: StepCallback = (step, stepIndex) => {
      setCurrentStep(step);
      onStepUpdate?.(step);
    };

    const handleComplete: CompleteCallback = () => {
      setIsRunning(false);
    };

    const unsubscribeStep = controller.onStep(handleStep);
    const unsubscribeComplete = controller.onComplete(handleComplete);

    return () => {
      unsubscribeStep();
      unsubscribeComplete();
    };
  }, [controller, onStepUpdate]);

  const runAlgorithm = useCallback(
    async (
      algorithmGenerator: Generator<AlgorithmStep>
    ): Promise<AlgorithmStep[]> => {
      if (!controller) {
        console.error("Controller is null");
        return [];
      }

      setIsRunning(true);

      // Collect all steps from generator
      const steps: AlgorithmStep[] = [];
      try {
        for (const step of algorithmGenerator) {
          steps.push(step);
        }
        console.log("Collected steps:", steps.length);
      } catch (error) {
        console.error("Error collecting steps:", error);
        setIsRunning(false);
        return [];
      }

      if (steps.length === 0) {
        console.warn("No steps generated from algorithm");
        setIsRunning(false);
        return [];
      }

      // Load steps into controller
      controller.loadSteps(steps);
      console.log("Steps loaded into controller");

      // Don't auto-play - let user click Play button
      // controller.play();

      return steps;
    },
    [controller]
  );

  const stop = useCallback(() => {
    if (controller) {
      controller.stop();
      setIsRunning(false);
      setCurrentStep(null);
    }
  }, [controller]);

  const pause = useCallback(() => {
    if (controller) {
      controller.pause();
      setIsRunning(false);
    }
  }, [controller]);

  const resume = useCallback(() => {
    if (controller) {
      controller.play();
      setIsRunning(true);
    }
  }, [controller]);

  return {
    isRunning,
    currentStep,
    runAlgorithm,
    stop,
    pause,
    resume,
  };
}

