"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useGridStore } from "@/lib/store/gridStore";
import { useAlgorithmStore } from "@/lib/store/algorithmStore";
import { useFeatureFlags } from "@/lib/store/featureFlags";
import { useTheme } from "next-themes";
import { Moon, Sun, Monitor, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const { rows, cols, setDimensions } = useGridStore();
  const { speed, setSpeed } = useAlgorithmStore();
  const { theme, setTheme } = useTheme();
  const { isPremium, setPremium } = useFeatureFlags();

  const speedPresets = [
    { label: "0.5x", value: 0.5 },
    { label: "1x", value: 1 },
    { label: "2x", value: 2 },
    { label: "5x", value: 5 },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto backdrop-blur-xl bg-card/50 dark:bg-white/5 border-border">
        <DialogHeader>
          <DialogTitle className="text-foreground">Settings</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Configure application preferences and defaults
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Theme Settings */}
          <Card className="backdrop-blur-xl bg-card/50 dark:bg-white/5 border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Appearance</CardTitle>
              <CardDescription className="text-muted-foreground">Choose your preferred theme</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Button
                  variant={theme === "light" ? "default" : "outline"}
                  onClick={() => setTheme("light")}
                  className={`flex-1 border-border ${
                    theme === "light" 
                      ? "bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white" 
                      : "text-foreground hover:bg-accent"
                  }`}
                >
                  <Sun className="w-4 h-4 mr-2" />
                  Light
                </Button>
                <Button
                  variant={theme === "dark" ? "default" : "outline"}
                  onClick={() => setTheme("dark")}
                  className={`flex-1 border-border ${
                    theme === "dark" 
                      ? "bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white" 
                      : "text-foreground hover:bg-accent"
                  }`}
                >
                  <Moon className="w-4 h-4 mr-2" />
                  Dark
                </Button>
                <Button
                  variant={theme === "system" ? "default" : "outline"}
                  onClick={() => setTheme("system")}
                  className={`flex-1 border-border ${
                    theme === "system" 
                      ? "bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white" 
                      : "text-foreground hover:bg-accent"
                  }`}
                >
                  <Monitor className="w-4 h-4 mr-2" />
                  System
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Grid Settings */}
          <Card className="backdrop-blur-xl bg-card/50 dark:bg-white/5 border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Grid Settings</CardTitle>
              <CardDescription className="text-muted-foreground">Default grid dimensions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-foreground">Default Rows: {rows}</Label>
                <Slider
                  value={[rows]}
                  onValueChange={([v]) => setDimensions(v, cols)}
                  min={10}
                  max={45}
                  step={5}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-foreground">Default Columns: {cols}</Label>
                <Slider
                  value={[cols]}
                  onValueChange={([v]) => setDimensions(rows, v)}
                  min={10}
                  max={80}
                  step={5}
                />
              </div>
            </CardContent>
          </Card>

          {/* Animation Settings */}
          <Card className="backdrop-blur-xl bg-card/50 dark:bg-white/5 border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Animation Settings</CardTitle>
              <CardDescription className="text-muted-foreground">Default animation speed</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-foreground">Default Speed: {speed}ms</Label>
                <Slider
                  value={[speed]}
                  onValueChange={([v]) => setSpeed(v)}
                  min={10}
                  max={500}
                  step={10}
                />
              </div>
              <div className="flex gap-2">
                {speedPresets.map((preset) => (
                  <Button
                    key={preset.value}
                    variant="outline"
                    size="sm"
                    onClick={() => setSpeed(preset.value * 50)}
                    className="flex-1 text-foreground border-border hover:bg-accent"
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Separator className="bg-border" />

          {/* Premium Toggle (for testing) */}
          <Card className="backdrop-blur-xl bg-card/50 dark:bg-white/5 border-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Crown className="w-5 h-5 text-yellow-500" />
                Premium Features
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Enable premium features for testing
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Enable Premium Mode</span>
                <Button
                  variant={isPremium ? "default" : "outline"}
                  onClick={() => setPremium(!isPremium)}
                  className={isPremium 
                    ? "bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white" 
                    : "text-foreground border-border hover:bg-accent"
                  }
                >
                  {isPremium ? "Premium Active" : "Enable Premium"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Separator className="bg-border" />

          {/* About Section */}
          <Card className="backdrop-blur-xl bg-card/50 dark:bg-white/5 border-border">
            <CardHeader>
              <CardTitle className="text-foreground">About</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>
                  <strong className="text-foreground">AlgoViz</strong> - A professional algorithm visualization tool
                </p>
                <p>Version 1.0.0</p>
                <p className="text-xs text-muted-foreground/70 mt-4">
                  Built with Next.js, TypeScript, Tailwind CSS, and Framer Motion
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}

