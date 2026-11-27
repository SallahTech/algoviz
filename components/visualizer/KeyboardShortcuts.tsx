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
      <DialogContent className="max-w-2xl bg-slate-50 dark:bg-slate-900 border-border">
        <DialogHeader>
          <DialogTitle className="text-foreground">Keyboard Shortcuts</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Speed up your workflow with these keyboard shortcuts
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {shortcuts.map((shortcut) => (
            <Card key={shortcut.key} className="bg-card dark:bg-white/5 border-border shadow-sm">
              <CardContent className="p-4 flex items-center justify-between">
                <span className="text-sm text-foreground">{shortcut.description}</span>
                <kbd className="min-w-[2rem] text-center px-2 py-1 bg-muted text-foreground border border-border border-b-2 rounded text-sm font-mono">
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

