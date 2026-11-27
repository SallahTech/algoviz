"use client";
import type { LucideIcon } from "lucide-react";

import { useEffect, useState } from "react";
import { motion, useSpring, useTransform } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface AnimatedMetricProps {
  label: string;
  value: number;
  unit?: string;
  icon?: LucideIcon;
  description?: string;
  format?: "integer" | "decimal";
}

/**
 * AnimatedMetric - Metric card with smooth number animation
 * 
 * Features:
 * - Smooth counting animation
 * - Micro-interactions on hover
 * - Subtle shadow effects
 */
export function AnimatedMetric({
  label,
  value,
  unit = "",
  icon: Icon,
  description,
  format = "integer",
}: AnimatedMetricProps) {
  const [displayValue, setDisplayValue] = useState(value);
  const spring = useSpring(value, {
    stiffness: 100,
    damping: 30,
    mass: 1,
  });

  useEffect(() => {
    const unsubscribe = spring.on("change", (latest) => {
      setDisplayValue(latest);
    });
    spring.set(value);
    return unsubscribe;
  }, [value, spring]);

  const formattedValue =
    format === "decimal"
      ? displayValue.toFixed(2)
      : Math.round(displayValue).toLocaleString();

  // Check if text is truncated (rough estimate based on line-clamp-2)
  const isLabelTruncated = label.length > 25;
  const isDescriptionTruncated = description && description.length > 60;
  const showTooltip = isLabelTruncated || isDescriptionTruncated;

  const tooltipContent = showTooltip ? (
    <div className="space-y-1.5">
      {isLabelTruncated && (
        <p className="font-medium text-sm">{label}</p>
      )}
      {isDescriptionTruncated && description && (
        <p className="text-xs text-slate-300 leading-relaxed">{description}</p>
      )}
    </div>
  ) : null;

  return (
    <TooltipProvider>
      <Tooltip content={tooltipContent} side="top" delayDuration={200}>
        <motion.div
          whileHover={{ y: -2, transition: { duration: 0.2 } }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="h-full w-full"
        >
          <Card className={`h-full shadow-sm hover:shadow-md transition-shadow flex flex-col ${showTooltip ? 'cursor-help' : ''}`}>
            <CardContent className="p-4 flex flex-col flex-1 min-h-0">
              <div className="flex flex-col flex-1 min-h-0 items-center text-center">
                {Icon && (
                  <div className="mb-2 flex-shrink-0 flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-300">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                )}
                <p className="text-sm font-medium text-muted-foreground dark:text-white break-words line-clamp-2 mb-3 flex-shrink-0">
                  {label}
                </p>
                <motion.p
                  className="text-3xl font-bold mb-3 flex-shrink-0 break-words dark:text-white"
                  key={value}
                  initial={{ scale: 1.2, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  {formattedValue}
                  {unit && (
                    <span className="text-lg text-muted-foreground dark:text-slate-300 ml-1">
                      {unit}
                    </span>
                  )}
                </motion.p>
                {description && (
                  <p className="text-xs text-muted-foreground dark:text-slate-300 mt-auto break-words line-clamp-2">
                    {description}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </Tooltip>
    </TooltipProvider>
  );
}

