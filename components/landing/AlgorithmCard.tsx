"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import Link from "next/link";

interface AlgorithmCardProps {
  algorithm: {
    name: string;
    description: string;
    complexity: string;
    icon: LucideIcon;
    color: string;
  };
  index: number;
}

export function AlgorithmCard({ algorithm, index }: AlgorithmCardProps) {
  const Icon = algorithm.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      whileHover={{ y: -5 }}
    >
      <Link href="/visualizer">
        <Card className="h-full backdrop-blur-xl bg-card/80 border-border hover:border-violet-500/40 dark:bg-white/5 dark:border-white/10 dark:hover:bg-white/10 dark:hover:border-white/20 transition-all cursor-pointer group">
          <CardHeader>
            <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${algorithm.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
              <Icon className="w-6 h-6 text-white" />
            </div>
            <CardTitle className="text-foreground">{algorithm.name}</CardTitle>
            <div className="mt-2">
              <span className="text-xs font-mono text-violet-700 bg-violet-500/10 dark:text-violet-300 dark:bg-violet-500/20 px-2 py-1 rounded">
                {algorithm.complexity}
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription className="text-muted-foreground dark:text-slate-300">
              {algorithm.description}
            </CardDescription>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}

