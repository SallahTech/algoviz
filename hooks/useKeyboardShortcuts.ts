import { useEffect } from "react";
import { useGridStore } from "@/lib/store/gridStore";

interface UseKeyboardShortcutsProps {
  onRun?: () => void;
  onReset?: () => void;
  onClear?: () => void;
  onRandomMaze?: () => void;
  disabled?: boolean;
}

export function useKeyboardShortcuts({
  onRun,
  onReset,
  onClear,
  onRandomMaze,
  disabled = false,
}: UseKeyboardShortcutsProps) {
  useEffect(() => {
    if (disabled) return;

    const handleKeyPress = (e: KeyboardEvent) => {
      // Ignore if typing in input/textarea
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target instanceof HTMLElement && e.target.isContentEditable)
      ) {
        return;
      }

      // Prevent default for our shortcuts
      switch (e.key.toLowerCase()) {
        case " ": // Space to run
          e.preventDefault();
          onRun?.();
          break;
        case "r": // R to reset
          if (!e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            onReset?.();
          }
          break;
        case "c": // C to clear walls
          if (!e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            onClear?.();
          }
          break;
        case "m": // M for random maze
          if (!e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            onRandomMaze?.();
          }
          break;
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [onRun, onReset, onClear, onRandomMaze, disabled]);
}

