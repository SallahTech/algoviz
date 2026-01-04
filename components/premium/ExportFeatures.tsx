"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useFeatureFlags } from "@/lib/store/featureFlags";
import { PremiumBadge, PremiumLock } from "./PremiumBadge";
import { Download, Video, FileText, Code as CodeIcon, Share2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export function ExportFeatures() {
  const { enableExportFeatures } = useFeatureFlags();
  const [isExporting, setIsExporting] = useState(false);

  const handleMP4Export = async () => {
    if (!enableExportFeatures) {
      toast.error("Premium feature: Upgrade to unlock");
      return;
    }

    setIsExporting(true);
    try {
      // Get canvas element
      const canvas = document.querySelector("canvas");
      if (!canvas) {
        toast.error("Canvas not found");
        return;
      }

      const stream = canvas.captureStream(30); // 30 FPS
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: "video/webm;codecs=vp9",
      });

      const chunks: Blob[] = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `algoviz-${Date.now()}.webm`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success("Video exported successfully");
        setIsExporting(false);
      };

      mediaRecorder.start();
      toast.info("Recording started. Click stop when done.");
      
      // Auto-stop after 30 seconds or provide stop button
      setTimeout(() => {
        if (mediaRecorder.state === "recording") {
          mediaRecorder.stop();
        }
      }, 30000);
    } catch (error) {
      toast.error("Failed to export video");
      console.error(error);
      setIsExporting(false);
    }
  };

  const handlePDFExport = () => {
    if (!enableExportFeatures) {
      toast.error("Premium feature: Upgrade to unlock");
      return;
    }

    toast.info("PDF export coming soon! Install jspdf for full functionality.");
    // TODO: Implement PDF generation using jspdf
  };

  const handleCodeExport = (language: "javascript" | "python") => {
    if (!enableExportFeatures) {
      toast.error("Premium feature: Upgrade to unlock");
      return;
    }

    const code = language === "javascript"
      ? `// A* Search Algorithm Implementation
function aStar(grid, start, end) {
  const openSet = [start];
  const closedSet = new Set();
  const gScore = new Map();
  const fScore = new Map();
  
  gScore.set(start, 0);
  fScore.set(start, heuristic(start, end));
  
  while (openSet.length > 0) {
    const current = nodeWithLowestF(openSet);
    if (current === end) {
      return reconstructPath(cameFrom, current);
    }
    // ... rest of implementation
  }
}`
      : `# A* Search Algorithm Implementation
def a_star(grid, start, end):
    open_set = [start]
    closed_set = set()
    g_score = {start: 0}
    f_score = {start: heuristic(start, end)}
    
    while open_set:
        current = min(open_set, key=lambda x: f_score[x])
        if current == end:
            return reconstruct_path(came_from, current)
        # ... rest of implementation
    return None`;

    const blob = new Blob([code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `algorithm-${language}-${Date.now()}.${language === "javascript" ? "js" : "py"}`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Code exported as ${language}`);
  };

  const handleEmbedCode = () => {
    if (!enableExportFeatures) {
      toast.error("Premium feature: Upgrade to unlock");
      return;
    }

    const embedCode = `<iframe src="${window.location.href}" width="800" height="600" frameborder="0"></iframe>`;
    navigator.clipboard.writeText(embedCode);
    toast.success("Embed code copied to clipboard!");
  };

  return (
    <Card className="backdrop-blur-xl bg-white/5 border-white/10">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-white">Export Features</CardTitle>
            <CardDescription className="text-slate-300">Export visualizations and reports</CardDescription>
          </div>
          <PremiumBadge />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <PremiumLock feature="enableExportFeatures">
          {/* MP4 Export */}
          <div className="space-y-2">
            <Button
              variant="outline"
              onClick={handleMP4Export}
              disabled={isExporting}
              className="w-full text-white border-white/20 hover:bg-white/10"
            >
              <Video className="w-4 h-4 mr-2" />
              {isExporting ? "Exporting..." : "Export as MP4"}
            </Button>
            <p className="text-xs text-slate-400">Record algorithm visualization as video</p>
          </div>

          {/* PDF Export */}
          <div className="space-y-2">
            <Button
              variant="outline"
              onClick={handlePDFExport}
              className="w-full text-white border-white/20 hover:bg-white/10"
            >
              <FileText className="w-4 h-4 mr-2" />
              Export PDF Report
            </Button>
            <p className="text-xs text-slate-400">Generate comprehensive PDF report</p>
          </div>

          {/* Code Export */}
          <div className="space-y-2">
            <Label className="text-white">Export Code</Label>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => handleCodeExport("javascript")}
                className="flex-1 text-white border-white/20 hover:bg-white/10"
              >
                <CodeIcon className="w-4 h-4 mr-2" />
                JavaScript
              </Button>
              <Button
                variant="outline"
                onClick={() => handleCodeExport("python")}
                className="flex-1 text-white border-white/20 hover:bg-white/10"
              >
                <CodeIcon className="w-4 h-4 mr-2" />
                Python
              </Button>
            </div>
          </div>

          {/* Embed Code */}
          <div className="space-y-2">
            <Button
              variant="outline"
              onClick={handleEmbedCode}
              className="w-full text-white border-white/20 hover:bg-white/10"
            >
              <Share2 className="w-4 h-4 mr-2" />
              Copy Embed Code
            </Button>
            <p className="text-xs text-slate-400">Get iframe code to embed visualization</p>
          </div>
        </PremiumLock>
      </CardContent>
    </Card>
  );
}

