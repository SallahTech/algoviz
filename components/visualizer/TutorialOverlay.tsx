"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface TutorialOverlayProps {
  onClose: () => void;
}

export function TutorialOverlay({ onClose }: TutorialOverlayProps) {
  const steps = [
    {
      title: "Welcome to AlgoViz!",
      description: "Visualize pathfinding algorithms in real-time with beautiful animations.",
    },
    {
      title: "Set Start & End",
      description: "Right-click on cells to set start (green) and end (red) points.",
    },
    {
      title: "Draw Walls",
      description: "Click and drag to draw walls. Click again to erase.",
    },
    {
      title: "Run Algorithm",
      description: "Select an algorithm and click 'Run' to see it find a path.",
    },
    {
      title: "Explore Metrics",
      description: "Check the right panel for real-time performance metrics and insights.",
    },
  ];

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl backdrop-blur-xl bg-white/5 border-white/10">
        <DialogHeader>
          <DialogTitle className="text-white">Welcome to AlgoViz!</DialogTitle>
          <DialogDescription className="text-slate-300">
            Let's get you started with a quick tour
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 mt-4">
          {steps.map((step, index) => (
            <Card key={index} className="backdrop-blur-xl bg-white/5 border-white/10">
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-bold">
                    {index + 1}
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-1">{step.title}</h3>
                    <p className="text-sm text-slate-300">{step.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="flex justify-end mt-6">
          <Button
            onClick={onClose}
            className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white"
          >
            Get Started
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

