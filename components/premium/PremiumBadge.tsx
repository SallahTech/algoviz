"use client";

import { Crown } from "lucide-react";
import { useFeatureFlags } from "@/lib/store/featureFlags";

interface PremiumBadgeProps {
  feature?: string;
  className?: string;
}

export function PremiumBadge({ feature, className = "" }: PremiumBadgeProps) {
  const { isPremium } = useFeatureFlags();

  if (isPremium) return null;

  return (
    <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-xs font-medium ${className}`}>
      <Crown className="w-3 h-3" />
      <span>Premium</span>
    </div>
  );
}

export function PremiumLock({ children, feature }: { children: React.ReactNode; feature: "enableCustomScenarios" | "enableEducationalMode" | "enableAdvancedAlgorithms" | "enableWeightedGraphs" | "enableExportFeatures" }) {
  const flags = useFeatureFlags();
  const isEnabled = flags.isPremium && flags[feature];

  if (isEnabled) {
    return <>{children}</>;
  }

  return (
    <div className="relative">
      <div className="opacity-50 pointer-events-none">{children}</div>
      <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg backdrop-blur-sm">
        <div className="text-center p-4">
          <Crown className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
          <p className="text-white font-medium mb-1">Premium Feature</p>
          <p className="text-sm text-slate-300">Upgrade to unlock this feature</p>
        </div>
      </div>
    </div>
  );
}

