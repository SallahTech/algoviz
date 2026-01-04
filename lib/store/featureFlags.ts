import { create } from "zustand";

interface FeatureFlags {
  isPremium: boolean;
  enableCustomScenarios: boolean;
  enableEducationalMode: boolean;
  enableAdvancedAlgorithms: boolean;
  enableWeightedGraphs: boolean;
  enableExportFeatures: boolean;
  
  // Actions
  setPremium: (premium: boolean) => void;
  toggleFeature: (feature: keyof Omit<FeatureFlags, "isPremium" | "setPremium" | "toggleFeature">) => void;
}

export const useFeatureFlags = create<FeatureFlags>((set) => ({
  isPremium: false, // Set to true for testing, or implement payment logic
  enableCustomScenarios: false,
  enableEducationalMode: false,
  enableAdvancedAlgorithms: false,
  enableWeightedGraphs: false,
  enableExportFeatures: false,

  setPremium: (premium: boolean) =>
    set({
      isPremium: premium,
      enableCustomScenarios: premium,
      enableEducationalMode: premium,
      enableAdvancedAlgorithms: premium,
      enableWeightedGraphs: premium,
      enableExportFeatures: premium,
    }),

  toggleFeature: (feature) =>
    set((state) => ({
      [feature]: !state[feature],
    })),
}));

// Helper hook to check if a feature is available
export function useIsFeatureEnabled(feature: keyof Omit<FeatureFlags, "isPremium" | "setPremium" | "toggleFeature">): boolean {
  const flags = useFeatureFlags();
  return flags.isPremium && flags[feature];
}

