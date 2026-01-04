"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface KeyboardShortcutsProps {
  onClose: () => void;
}

export function KeyboardShortcuts({ onClose }: KeyboardShortcutsProps) {
  const shortcuts = [
    { key: "Space", description: "Run/Pause algorithm" },
    { key: "R", description: "Reset grid" },
    { key: "C", description: "Clear walls" },
    { key: "M", description: "Generate random maze" },
    { key: "?", description: "Show keyboard shortcuts" },
    { key: "Esc", description: "Close dialogs" },
    { key: "←", description: "Step backward" },
    { key: "→", description: "Step forward" },
  ];

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl backdrop-blur-xl bg-white/5 border-white/10">
        <DialogHeader>
          <DialogTitle className="text-white">Keyboard Shortcuts</DialogTitle>
          <DialogDescription className="text-slate-300">
            Speed up your workflow with these keyboard shortcuts
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {shortcuts.map((shortcut) => (
            <Card key={shortcut.key} className="backdrop-blur-xl bg-white/5 border-white/10">
              <CardContent className="p-4 flex items-center justify-between">
                <span className="text-sm text-slate-300">{shortcut.description}</span>
                <kbd className="px-2 py-1 bg-white/10 border border-white/20 rounded text-sm font-mono">
                  {shortcut.key}
                </kbd>
              </CardContent>
            </Card>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

