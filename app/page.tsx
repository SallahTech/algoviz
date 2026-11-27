"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Play, 
  Zap, 
  Target,
  TrendingUp, 
  Code, 
  Sparkles,
  ArrowRight,
  Github,
  Moon,
  Sun
} from "lucide-react";
import { useState, useEffect } from "react";
import Image from "next/image";
import { AlgorithmCard } from "@/components/landing/AlgorithmCard";
import { ThemeToggle } from "@/components/landing/ThemeToggle";

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const algorithms = [
    {
      name: "A* Search",
      description: "Optimal pathfinding with heuristic guidance. Guarantees shortest path with admissible heuristic.",
      complexity: "O(b^d)",
      icon: Target,
      color: "from-violet-500 to-purple-600",
    },
    {
      name: "Dijkstra's",
      description: "Finds shortest paths in weighted graphs. Always expands minimum distance node first.",
      complexity: "O((V+E) log V)",
      icon: TrendingUp,
      color: "from-blue-500 to-cyan-600",
    },
    {
      name: "BFS",
      description: "Breadth-first exploration. Guarantees shortest path in unweighted graphs.",
      complexity: "O(V + E)",
      icon: Zap,
      color: "from-emerald-500 to-teal-600",
    },
    {
      name: "DFS",
      description: "Depth-first exploration. Memory efficient but doesn't guarantee shortest path.",
      complexity: "O(V + E)",
      icon: Code,
      color: "from-orange-500 to-red-600",
    },
  ];

  const features = [
    {
      title: "Real-time Visualization",
      description: "Watch algorithms explore paths step-by-step with smooth animations",
      icon: Play,
    },
    {
      title: "Performance Metrics",
      description: "Track nodes explored, execution time, and space complexity in real-time",
      icon: TrendingUp,
    },
    {
      title: "Interactive Grid",
      description: "Draw walls, set start/end points, and generate mazes with ease",
      icon: Target,
    },
    {
      title: "Algorithm Comparison",
      description: "Compare multiple algorithms side-by-side on the same grid",
      icon: Sparkles,
    },
  ];

  if (!mounted) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-slate-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 text-foreground" id="main-content">
      {/* Animated Background Grid */}
      <div className="fixed inset-0 opacity-5 dark:opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px',
        }} />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 border-b border-border backdrop-blur-xl bg-card/50 dark:bg-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <Image src="/logo-icon.svg" alt="AlgoViz" width={32} height={32} className="w-8 h-8" />
              <span className="text-xl font-bold">AlgoViz</span>
            </div>
            <div className="flex items-center gap-4">
              <ThemeToggle />
              <Button variant="ghost" size="sm" asChild>
                <a href="https://github.com/SallahTech/algoviz" target="_blank" rel="noopener noreferrer" aria-label="View source on GitHub">
                  <Github className="w-4 h-4" />
                </a>
              </Button>
              <Button asChild>
                <Link href="/visualizer">
                  Get Started
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 pt-20 pb-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="inline-block mb-4"
            >
              <span className="px-4 py-2 bg-gradient-to-r from-violet-500/20 to-purple-500/20 border border-violet-500/30 rounded-full text-sm text-violet-600 dark:text-violet-300">
                Interactive Algorithm Visualization
              </span>
            </motion.div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-foreground via-violet-600 to-purple-600 dark:from-white dark:via-violet-200 dark:to-purple-200 bg-clip-text text-transparent">
              Visualize Pathfinding
              <br />
              Algorithms in Real-Time
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              Explore A*, Dijkstra's, BFS, and DFS algorithms with beautiful,
              interactive visualizations. Understand how pathfinding works through
              step-by-step animations.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Button size="lg" asChild className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700">
                <Link href="/visualizer">
                  <Play className="w-5 h-5 mr-2" />
                  Try It Now
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="border-border hover:bg-accent" asChild>
                <a href="#features">Learn More</a>
              </Button>
            </div>
          </motion.div>

          {/* Animated Grid Demo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="max-w-4xl mx-auto mb-20"
          >
            <div className="relative backdrop-blur-xl bg-card/50 dark:bg-white/5 border border-border rounded-2xl p-8 shadow-2xl">
              <div className="grid grid-cols-20 gap-1" style={{ gridTemplateColumns: 'repeat(20, minmax(0, 1fr))' }}>
                {Array.from({ length: 400 }).map((_, i) => (
                  <motion.div
                    key={i}
                    className="aspect-square rounded-sm bg-slate-700/50"
                    initial={{ opacity: 0 }}
                    animate={{ 
                      opacity: [0, 1, 0.5],
                      backgroundColor: [
                        "rgb(51 65 85 / 0.5)",
                        "rgb(139 92 246 / 0.8)",
                        "rgb(51 65 85 / 0.5)",
                      ],
                    }}
                    transition={{
                      duration: 2,
                      delay: i * 0.01,
                      repeat: Infinity,
                      repeatDelay: 4,
                    }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Algorithm Cards */}
      <section id="features" className="relative z-10 py-20 px-4 sm:px-6 lg:px-8 scroll-mt-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold mb-4">Supported Algorithms</h2>
            <p className="text-xl text-muted-foreground">
              Explore different pathfinding strategies
            </p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {algorithms.map((algo, index) => (
              <AlgorithmCard key={algo.name} algorithm={algo} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold mb-4">Features</h2>
            <p className="text-xl text-muted-foreground">
              Everything you need to understand pathfinding algorithms
            </p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Card className="backdrop-blur-xl bg-card/50 dark:bg-white/5 border-border hover:bg-accent dark:hover:bg-white/10 transition-colors">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gradient-to-br from-violet-500/20 to-purple-500/20 rounded-lg">
                        <feature.icon className="w-6 h-6 text-violet-600 dark:text-violet-300" />
                      </div>
                      <CardTitle className="text-foreground">{feature.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-muted-foreground">
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="backdrop-blur-xl bg-gradient-to-r from-violet-500/20 to-purple-500/20 border border-violet-500/30 rounded-2xl p-12"
          >
            <h2 className="text-4xl font-bold mb-4">Ready to Explore?</h2>
            <p className="text-xl text-muted-foreground mb-8">
              Start visualizing algorithms now and see how pathfinding works in real-time
            </p>
            <Button size="lg" asChild className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700">
              <Link href="/visualizer">
                <Play className="w-5 h-5 mr-2" />
                Launch Visualizer
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center text-muted-foreground">
          <p>Built with Next.js, TypeScript, and Framer Motion</p>
        </div>
      </footer>
    </div>
  );
}
