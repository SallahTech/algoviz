"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface TooltipProps {
  children: React.ReactNode;
  content: React.ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  className?: string;
  delayDuration?: number;
}

const TooltipProvider = ({ children }: { children: React.ReactNode }) => {
  return <>{children}</>;
};

const Tooltip = ({ children, content, side = "top", delayDuration = 200 }: TooltipProps) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const timeoutRef = React.useRef<NodeJS.Timeout>();

  const handleMouseEnter = () => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(true);
    }, delayDuration);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsOpen(false);
  };

  React.useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <div
      className="relative inline-block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
      {isOpen && content && (
        <div
          className={cn(
            "absolute z-50 px-3 py-1.5 text-sm rounded-md border backdrop-blur-xl bg-white/10 border-white/20 text-white shadow-lg pointer-events-none whitespace-normal max-w-xs",
            side === "top" && "bottom-full left-1/2 -translate-x-1/2 mb-2",
            side === "bottom" && "top-full left-1/2 -translate-x-1/2 mt-2",
            side === "left" && "right-full top-1/2 -translate-y-1/2 mr-2",
            side === "right" && "left-full top-1/2 -translate-y-1/2 ml-2"
          )}
        >
          {content}
          {/* Arrow */}
          <div
            className={cn(
              "absolute w-2 h-2 bg-white/10 border-white/20 rotate-45",
              side === "top" && "top-full left-1/2 -translate-x-1/2 -mt-1 border-r border-b",
              side === "bottom" && "bottom-full left-1/2 -translate-x-1/2 -mb-1 border-l border-t",
              side === "left" && "left-full top-1/2 -translate-y-1/2 -ml-1 border-t border-r",
              side === "right" && "right-full top-1/2 -translate-y-1/2 -mr-1 border-b border-l"
            )}
          />
        </div>
      )}
    </div>
  );
};

const TooltipTrigger = ({ children, asChild }: { children: React.ReactNode; asChild?: boolean }) => {
  return <>{children}</>;
};

const TooltipContent = ({ children, className, side }: { children: React.ReactNode; className?: string; side?: string }) => {
  return <>{children}</>;
};

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
