"use client";

import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useGridStore } from "@/lib/store/gridStore";
import { useFeatureFlags } from "@/lib/store/featureFlags";
import { PremiumBadge, PremiumLock } from "./PremiumBadge";
import { Upload, Download, Share2, Link as LinkIcon, Save, FolderOpen, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";

const PRESET_CHALLENGES = [
  { name: "Simple Maze", description: "Basic maze with clear path" },
  { name: "Complex Labyrinth", description: "Intricate maze with multiple dead ends" },
  { name: "Optimal Path Test", description: "Scenario designed to test algorithm efficiency" },
  { name: "Weighted Challenge", description: "Grid with varying terrain costs" },
];

export function CustomScenarios() {
  const [selectedPreset, setSelectedPreset] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { saveGrid, loadGrid, exportToURL, importFromURL, setDimensions } = useGridStore();
  const { isPremium, enableCustomScenarios } = useFeatureFlags();

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!enableCustomScenarios) {
      toast.error("Premium feature: Upgrade to unlock custom scenarios");
      return;
    }

    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }

    try {
      const img = new Image();
      const reader = new FileReader();

      reader.onload = (event) => {
        img.onload = () => {
          // Convert image to grid
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          if (!ctx) return;

          canvas.width = img.width;
          canvas.height = img.height;
          ctx.drawImage(img, 0, 0);

          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const pixels = imageData.data;

          // Resize to reasonable grid size (max 80x50)
          const maxRows = 50;
          const maxCols = 80;
          const scaleX = Math.min(1, maxCols / canvas.width);
          const scaleY = Math.min(1, maxRows / canvas.height);
          const scale = Math.min(scaleX, scaleY);

          const rows = Math.floor(canvas.height * scale);
          const cols = Math.floor(canvas.width * scale);

          setDimensions(rows, cols);

          // Convert pixels to grid (simple threshold)
          const grid = useGridStore.getState().grid;
          const sampleStep = Math.max(1, Math.floor(1 / scale));

          for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
              const srcRow = Math.floor(row / scale);
              const srcCol = Math.floor(col / scale);
              const idx = (srcRow * canvas.width + srcCol) * 4;
              const r = pixels[idx];
              const g = pixels[idx + 1];
              const b = pixels[idx + 2];
              const brightness = (r + g + b) / 3;

              // Dark pixels = walls, light pixels = empty
              if (brightness < 128) {
                grid[row][col] = "wall";
              } else {
                grid[row][col] = "empty";
              }
            }
          }

          useGridStore.setState({ grid });
          toast.success(`Image converted to ${rows}x${cols} grid`);
        };

        img.src = event.target?.result as string;
      };

      reader.readAsDataURL(file);
    } catch (error) {
      toast.error("Failed to process image");
      console.error(error);
    }
  };

  const handleSave = () => {
    if (!enableCustomScenarios) {
      toast.error("Premium feature: Upgrade to unlock");
      return;
    }

    const data = saveGrid();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `algoviz-grid-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Grid configuration saved");
  };

  const handleLoad = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!enableCustomScenarios) {
      toast.error("Premium feature: Upgrade to unlock");
      return;
    }

    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const data = event.target?.result as string;
      if (loadGrid(data)) {
        toast.success("Grid configuration loaded");
      } else {
        toast.error("Failed to load grid configuration");
      }
    };
    reader.readAsText(file);
  };

  const handleShare = () => {
    if (!enableCustomScenarios) {
      toast.error("Premium feature: Upgrade to unlock");
      return;
    }

    const url = exportToURL();
    const shareUrl = `${window.location.origin}${window.location.pathname}?grid=${url}`;

    if (navigator.share) {
      navigator.share({
        title: "AlgoViz Grid Configuration",
        text: "Check out this algorithm visualization grid!",
        url: shareUrl,
      });
    } else {
      navigator.clipboard.writeText(shareUrl);
      toast.success("Share URL copied to clipboard!");
    }
  };

  const handleLoadFromURL = () => {
    if (!enableCustomScenarios) {
      toast.error("Premium feature: Upgrade to unlock");
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const gridParam = params.get("grid");
    if (gridParam) {
      if (importFromURL(gridParam)) {
        toast.success("Grid loaded from URL");
      } else {
        toast.error("Failed to load grid from URL");
      }
    }
  };

  const handlePresetLoad = (presetName: string) => {
    if (!enableCustomScenarios) {
      toast.error("Premium feature: Upgrade to unlock");
      return;
    }

    // Generate preset based on name
    const { generateRandomMaze, resetGrid } = useGridStore.getState();
    
    switch (presetName) {
      case "Simple Maze":
        resetGrid();
        generateRandomMaze(0.2);
        break;
      case "Complex Labyrinth":
        resetGrid();
        generateRandomMaze(0.4);
        break;
      case "Optimal Path Test":
        resetGrid();
        // Create a specific pattern
        break;
      case "Weighted Challenge":
        resetGrid();
        generateRandomMaze(0.3);
        // Add weights
        break;
    }
    toast.success(`Loaded preset: ${presetName}`);
  };

  return (
    <Card className="backdrop-blur-xl bg-white/5 border-white/10">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-white">Custom Scenarios</CardTitle>
            <CardDescription className="text-slate-300">Upload, save, and share grid configurations</CardDescription>
          </div>
          <PremiumBadge />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <PremiumLock feature="enableCustomScenarios">
          {/* Image Upload */}
          <div className="space-y-2">
            <Label className="text-white">Upload Image</Label>
            <div className="flex gap-2">
              <Input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 text-white border-white/20 hover:bg-white/10"
              >
                <ImageIcon className="w-4 h-4 mr-2" />
                Upload Image
              </Button>
            </div>
            <p className="text-xs text-slate-400">Convert images to grid (dark = walls, light = empty)</p>
          </div>

          {/* Save/Load */}
          <div className="space-y-2">
            <Label className="text-white">Save/Load Configuration</Label>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleSave}
                className="flex-1 text-white border-white/20 hover:bg-white/10"
              >
                <Download className="w-4 h-4 mr-2" />
                Save
              </Button>
              <Input
                type="file"
                accept=".json"
                onChange={handleLoad}
                className="hidden"
                id="load-file"
              />
              <Button
                variant="outline"
                onClick={() => document.getElementById("load-file")?.click()}
                className="flex-1 text-white border-white/20 hover:bg-white/10"
              >
                <FolderOpen className="w-4 h-4 mr-2" />
                Load
              </Button>
            </div>
          </div>

          {/* Share URL */}
          <div className="space-y-2">
            <Label className="text-white">Share Configuration</Label>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleShare}
                className="flex-1 text-white border-white/20 hover:bg-white/10"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share URL
              </Button>
              <Button
                variant="outline"
                onClick={handleLoadFromURL}
                className="flex-1 text-white border-white/20 hover:bg-white/10"
              >
                <LinkIcon className="w-4 h-4 mr-2" />
                Load from URL
              </Button>
            </div>
          </div>

          {/* Preset Challenges */}
          <div className="space-y-2">
            <Label className="text-white">Preset Challenges</Label>
            <Select value={selectedPreset} onValueChange={setSelectedPreset}>
              <SelectTrigger className="bg-white/5 border-white/10 text-white">
                <SelectValue placeholder="Select a preset challenge" />
              </SelectTrigger>
              <SelectContent>
                {PRESET_CHALLENGES.map((preset) => (
                  <SelectItem key={preset.name} value={preset.name}>
                    {preset.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedPreset && (
              <Button
                variant="outline"
                onClick={() => handlePresetLoad(selectedPreset)}
                className="w-full text-white border-white/20 hover:bg-white/10"
              >
                Load Preset
              </Button>
            )}
          </div>
        </PremiumLock>
      </CardContent>
    </Card>
  );
}

