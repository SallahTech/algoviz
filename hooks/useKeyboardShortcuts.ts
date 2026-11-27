import { useEffect, useRef } from "react";

interface UseKeyboardShortcutsProps {
  onRun?: () => void;
  onReset?: () => void;
  onClear?: () => void;
  onRandomMaze?: () => void;
  onStepBackward?: () => void;
  onStepForward?: () => void;
  disabled?: boolean;
}

// Let focused controls keep their own keys: Space on a button, arrows on a slider, etc.
const INTERACTIVE =
  'input, textarea, select, button, a[href], [contenteditable="true"], [role="slider"], [role="combobox"], [role="option"], [role="tab"], [role="menuitem"]';

export function useKeyboardShortcuts(props: UseKeyboardShortcutsProps) {
  // Handlers change every render; keep the latest in a ref so the listener
  // is registered once instead of being torn down and re-added each render.
  const ref = useRef(props);
  ref.current = props;

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      const p = ref.current;
      if (p.disabled || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof Element && e.target.closest(INTERACTIVE)) return;
      if (document.querySelector('[role="dialog"]')) return;

      const actions: Record<string, (() => void) | undefined> = {
        " ": p.onRun,
        r: p.onReset,
        c: p.onClear,
        m: p.onRandomMaze,
        arrowleft: p.onStepBackward,
        arrowright: p.onStepForward,
      };
      const action = actions[e.key.toLowerCase()];
      if (!action) return;
      e.preventDefault();
      action();
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, []);
}
