import { AlgorithmStep } from "./types";

export type PlaybackState = "playing" | "paused" | "stopped";
export type PlaybackDirection = "forward" | "backward";

export interface AnimationConfig {
  baseDelay: number; // Base delay in ms between steps
  speedMultiplier: number; // 0.5x to 5x
  autoPlay: boolean;
  loop: boolean;
}

export interface AnimationState {
  currentStep: number;
  totalSteps: number;
  playbackState: PlaybackState;
  direction: PlaybackDirection;
  config: AnimationConfig;
  isAtStart: boolean;
  isAtEnd: boolean;
}

export type StepCallback = (step: AlgorithmStep, stepIndex: number) => void;
export type CompleteCallback = () => void;

/**
 * AnimationController - Manages algorithm visualization playback
 * 
 * Features:
 * - Play/Pause/Step Forward/Step Backward
 * - Speed control (0.5x to 5x)
 * - Skip to specific step
 * - Auto-play with configurable delay
 * - Smooth transitions
 */
export class AnimationController {
  private steps: AlgorithmStep[] = [];
  private currentStepIndex: number = -1;
  private playbackState: PlaybackState = "stopped";
  private direction: PlaybackDirection = "forward";
  private config: AnimationConfig = {
    baseDelay: 50,
    speedMultiplier: 1,
    autoPlay: false,
    loop: false,
  };
  private animationFrameId: number | null = null;
  private timeoutId: NodeJS.Timeout | null = null;
  private lastStepTime: number = 0;
  private lastTickTime: number = 0;

  private stepCallbacks: StepCallback[] = [];
  private completeCallbacks: CompleteCallback[] = [];

  /**
   * Load algorithm steps for animation
   */
  loadSteps(steps: AlgorithmStep[]): void {
    this.steps = steps;
    this.currentStepIndex = -1;
    this.playbackState = "stopped";
    this.lastStepTime = 0;
  }

  /**
   * Get current animation state
   */
  getState(): AnimationState {
    return {
      currentStep: this.currentStepIndex + 1,
      totalSteps: this.steps.length,
      playbackState: this.playbackState,
      direction: this.direction,
      isAtStart: this.isAtStart(),
      isAtEnd: this.isAtEnd(),
      config: { ...this.config },

    };
  }

  /**
   * Set speed multiplier (0.5 to 5.0)
   */
  setSpeed(multiplier: number): void {
    this.config.speedMultiplier = Math.max(0.5, Math.min(5.0, multiplier));
  }

  /**
   * Set base delay between steps
   */
  setBaseDelay(delay: number): void {
    this.config.baseDelay = Math.max(10, delay);
  }

  /**
   * Set auto-play mode
   */
  setAutoPlay(enabled: boolean): void {
    this.config.autoPlay = enabled;
  }

  /**
   * Set loop mode
   */
  setLoop(enabled: boolean): void {
    this.config.loop = enabled;
  }

  /**
   * Register callback for step updates
   */
  onStep(callback: StepCallback): () => void {
    this.stepCallbacks.push(callback);
    return () => {
      this.stepCallbacks = this.stepCallbacks.filter((cb) => cb !== callback);
    };
  }

  /**
   * Register callback for completion
   */
  onComplete(callback: CompleteCallback): () => void {
    this.completeCallbacks.push(callback);
    return () => {
      this.completeCallbacks = this.completeCallbacks.filter(
        (cb) => cb !== callback
      );
    };
  }

  /**
   * Play animation
   */
  play(): void {
    if (this.steps.length === 0) return;

    this.playbackState = "playing";
    this.direction = "forward";
    this.lastTickTime = 0;
    
    // If at the start, show first step immediately
    if (this.currentStepIndex === -1) {
      this.currentStepIndex = 0;
      this.notifyStep();
    }
    
    this.scheduleNextStep();
  }

  /**
   * Pause animation
   */
  pause(): void {
    this.playbackState = "paused";
    this.cancelScheduledStep();
  }

  /**
   * Stop animation and reset to beginning
   */
  stop(): void {
    this.playbackState = "stopped";
    this.currentStepIndex = -1;
    this.cancelScheduledStep();
  }

  /**
   * Step forward one step
   */
  stepForward(): void {
    if (this.currentStepIndex < this.steps.length - 1) {
      this.currentStepIndex++;
      this.notifyStep();
    }
  }

  /**
   * Step backward one step
   */
  stepBackward(): void {
    if (this.currentStepIndex > 0) {
      this.currentStepIndex--;
      this.notifyStep();
    }
  }

  /**
   * Jump to specific step
   */
  jumpToStep(stepIndex: number): void {
    const clampedIndex = Math.max(
      0,
      Math.min(this.steps.length - 1, stepIndex)
    );
    this.currentStepIndex = clampedIndex;
    this.notifyStep();
  }

  /**
   * Get current step
   */
  getCurrentStep(): AlgorithmStep | null {
    if (
      this.currentStepIndex >= 0 &&
      this.currentStepIndex < this.steps.length
    ) {
      return this.steps[this.currentStepIndex];
    }
    return null;
  }

  /**
   * Get all steps
   */
  getSteps(): AlgorithmStep[] {
    return this.steps;
  }

  /**
   * Check if at the beginning
   */
  isAtStart(): boolean {
    return this.currentStepIndex <= 0;
  }

  /**
   * Delay between steps. Long explorations (Dijkstra/BFS/DFS on a big grid can
   * be 1000+ steps) are capped so a full run takes at most MAX_RUN_MS at 1x;
   * short runs keep the user's chosen delay.
   */
  private static readonly MAX_RUN_MS = 8000;
  private getStepDelay(): number {
    const cap = AnimationController.MAX_RUN_MS / Math.max(1, this.steps.length);
    return Math.max(1, Math.min(this.config.baseDelay, cap)) / this.config.speedMultiplier;
  }

  /**
   * Check if at the end
   */
  isAtEnd(): boolean {
    return this.currentStepIndex >= this.steps.length - 1;
  }

  /**
   * Schedule next step using requestAnimationFrame for smooth 60fps
   */
  private scheduleNextStep(): void {
    if (this.playbackState !== "playing") return;

    const now = performance.now();
    const delay = this.getStepDelay();

    // Use requestAnimationFrame for smooth timing
    this.animationFrameId = requestAnimationFrame(() => {
      if (this.playbackState !== "playing") return;

      const elapsed = now - this.lastStepTime;

      if (elapsed >= delay || this.lastStepTime === 0) {
        this.lastStepTime = now;
        this.executeNextStep();
      } else {
        // Schedule again with remaining time
        this.timeoutId = setTimeout(() => {
          this.lastStepTime = performance.now();
          this.executeNextStep();
        }, delay - elapsed);
      }
    });
  }

  /**
   * Execute next step based on direction
   */
  private executeNextStep(): void {
    if (this.direction === "forward") {
      if (this.currentStepIndex < this.steps.length - 1) {
        // Rendering a step can take longer than the chosen delay. Catch up by
        // advancing as many steps as the elapsed time covers, so playback keeps
        // the speed the user picked. Each step holds the full visited set, so
        // skipping intermediate frames loses nothing visually.
        const delay = this.getStepDelay();
        const nowTs = performance.now();
        const elapsed = this.lastTickTime ? nowTs - this.lastTickTime : delay;
        this.lastTickTime = nowTs;
        const stepsPerTick = Math.min(100, Math.max(1, Math.floor(elapsed / delay)));
        let next = this.currentStepIndex;
        for (let i = 0; i < stepsPerTick && next < this.steps.length - 1; i++) {
          next++;
          if (this.steps[next]?.isComplete) break;
        }
        this.currentStepIndex = next;
        this.notifyStep();

        const currentStep = this.steps[this.currentStepIndex];
        if (currentStep && currentStep.isComplete) {
          this.handleComplete();
        } else if (this.currentStepIndex < this.steps.length - 1) {
          this.scheduleNextStep();
        } else {
          this.handleComplete();
        }
      } else {
        this.handleComplete();
      }
    } else {
      if (this.currentStepIndex > 0) {
        this.currentStepIndex--;
        this.notifyStep();
        this.scheduleNextStep();
      } else {
        this.pause();
      }
    }
  }

  /**
   * Notify all step callbacks
   */
  private notifyStep(): void {
    const step = this.getCurrentStep();
    if (step) {

      this.stepCallbacks.forEach((callback) =>
        callback(step, this.currentStepIndex)
      );
    } else {
      console.warn(`No step at index ${this.currentStepIndex}`);
    }
  }

  /**
   * Handle animation completion
   */
  private handleComplete(): void {
    this.completeCallbacks.forEach((callback) => callback());

    if (this.config.loop) {
      this.currentStepIndex = -1;
      this.scheduleNextStep();
    } else {
      this.pause();
    }
  }

  /**
   * Cancel scheduled step
   */
  private cancelScheduledStep(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    if (this.timeoutId !== null) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }

  /**
   * Cleanup resources
   */
  destroy(): void {
    this.stop();
    this.stepCallbacks = [];
    this.completeCallbacks = [];
  }
}
