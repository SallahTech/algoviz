"use client";
import { Search, CheckCircle2, MapPin, Timer, Layers, HardDrive } from "lucide-react";

import { useEffect, useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlgorithmStep, AlgorithmMetrics, AlgorithmType } from "@/lib/types";
import { AnimatedMetric } from "./AnimatedMetric";
import { PerformanceMonitor } from "./PerformanceMonitor";
import { AlgorithmInsights } from "./AlgorithmInsights";
import { ComparisonView } from "./ComparisonView";
import { MetricChart } from "./MetricChart";

interface MetricsDashboardProps {
  currentStep: AlgorithmStep | null;
  algorithmType: AlgorithmType;
  stepHistory?: AlgorithmStep[];
  isRunning?: boolean;
}

/**
 * MetricsDashboard - Comprehensive real-time metrics dashboard
 * 
 * Features:
 * - Live metrics with animated counters
 * - Performance monitoring (FPS, memory, CPU)
 * - Algorithm insights and explanations
 * - Comparison view for multiple algorithms
 * - Interactive charts
 */
export function MetricsDashboard({
  currentStep,
  algorithmType,
  stepHistory = [],
  isRunning = false,
}: MetricsDashboardProps) {
  const [metricsHistory, setMetricsHistory] = useState<
    Array<{ step: number; metrics: AlgorithmMetrics; timestamp: number }>
  >([]);

  // Update metrics history
  useEffect(() => {
    if (currentStep) {
      setMetricsHistory((prev) => [
        ...prev,
        {
          step: prev.length + 1,
          metrics: currentStep.metrics,
          timestamp: performance.now(),
        },
      ]);
    }
  }, [currentStep]);

  // Get current metrics
  const currentMetrics = currentStep?.metrics || {
    nodesExplored: 0,
    nodesVisited: 0,
    pathLength: 0,
    executionTime: 0,
    memoryUsage: 0,
    maxQueueSize: 0,
    spaceComplexity: 0,
  };

  // Calculate time complexity notation
  const timeComplexity = useMemo(() => {
    switch (algorithmType) {
      case "bfs":
        return { notation: "O(V + E)", explanation: "V = vertices, E = edges" };
      case "dfs":
        return { notation: "O(V + E)", explanation: "V = vertices, E = edges" };
      case "dijkstra":
        return {
          notation: "O((V + E) log V)",
          explanation: "With binary heap priority queue",
        };
      case "astar":
        return {
          notation: "O(b^d)",
          explanation: "b = branching factor, d = depth (worst case)",
        };
      default:
        return { notation: "O(?)", explanation: "Unknown" };
    }
  }, [algorithmType]);

  return (
    <div className="space-y-4">
      <Tabs defaultValue="live" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="live">Live Metrics</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
          <TabsTrigger value="comparison">Comparison</TabsTrigger>
        </TabsList>

        {/* Live Metrics Tab */}
        <TabsContent value="live" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-fr">
            <AnimatedMetric
              label="Nodes Explored"
              value={currentMetrics.nodesExplored}
              unit=""
              icon={Search}
              description="Total nodes examined by algorithm"
            />
            <AnimatedMetric
              label="Nodes Visited"
              value={currentMetrics.nodesVisited}
              unit=""
              icon={CheckCircle2}
              description="Nodes added to visited set"
            />
            <AnimatedMetric
              label="Path Length"
              value={currentMetrics.pathLength}
              unit=" cells"
              icon={MapPin}
              description="Length of shortest path found"
            />
            <AnimatedMetric
              label="Execution Time"
              value={currentMetrics.executionTime}
              unit=" ms"
              icon={Timer}
              description="Time taken to find path"
              format="decimal"
            />
            <AnimatedMetric
              label="Queue/Stack Size"
              value={currentMetrics.maxQueueSize}
              unit=""
              icon={Layers}
              description="Maximum size of open set"
            />
            <AnimatedMetric
              label="Space Complexity"
              value={currentMetrics.spaceComplexity}
              unit=""
              icon={HardDrive}
              description="Current memory usage estimate"
            />
          </div>

          {/* Time Complexity Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-white">Time Complexity</CardTitle>
              <CardDescription className="text-slate-300">Algorithm efficiency analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold font-mono dark:text-white">
                    {timeComplexity.notation}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground dark:text-slate-300">
                  {timeComplexity.explanation}
                </p>
                <div className="mt-4 p-3 bg-muted rounded-md">
                  <p className="text-xs text-muted-foreground dark:text-slate-300">
                    <strong>Note:</strong> Actual performance depends on grid
                    size, obstacle density, and implementation details.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Metrics Chart */}
          {metricsHistory.length > 0 && (
            <MetricChart
              data={metricsHistory}
              title="Metrics Over Time"
            />
          )}
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance">
          <PerformanceMonitor isRunning={isRunning} />
        </TabsContent>

        {/* Insights Tab */}
        <TabsContent value="insights">
          <AlgorithmInsights
            currentStep={currentStep}
            algorithmType={algorithmType}
          />
        </TabsContent>

        {/* Comparison Tab */}
        <TabsContent value="comparison">
          <ComparisonView stepHistory={stepHistory} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

