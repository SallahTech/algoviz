"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlgorithmStep, AlgorithmType } from "@/lib/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface ComparisonViewProps {
  stepHistory?: AlgorithmStep[];
}

interface AlgorithmComparison {
  algorithm: AlgorithmType;
  metrics: {
    nodesExplored: number;
    nodesVisited: number;
    pathLength: number;
    executionTime: number;
    maxQueueSize: number;
    spaceComplexity: number;
  };
}

/**
 * ComparisonView - Compare multiple algorithms side-by-side
 * 
 * Features:
 * - Side-by-side metric comparison
 * - Efficiency charts over time
 * - Performance comparison table
 */
export function ComparisonView({ stepHistory = [] }: ComparisonViewProps) {
  const [comparisons, setComparisons] = useState<AlgorithmComparison[]>([]);

  // Extract comparison data from history
  const comparisonData = comparisons.map((comp) => ({
    algorithm: comp.algorithm.toUpperCase(),
    "Nodes Explored": comp.metrics.nodesExplored,
    "Nodes Visited": comp.metrics.nodesVisited,
    "Path Length": comp.metrics.pathLength,
    "Execution Time": comp.metrics.executionTime,
    "Max Queue Size": comp.metrics.maxQueueSize,
  }));

  const efficiencyData = comparisons.map((comp) => ({
    algorithm: comp.algorithm.toUpperCase(),
    efficiency: comp.metrics.pathLength > 0
      ? comp.metrics.nodesExplored / comp.metrics.pathLength
      : 0,
    speed: comp.metrics.executionTime > 0
      ? comp.metrics.nodesExplored / comp.metrics.executionTime
      : 0,
  }));

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-white">Algorithm Comparison</CardTitle>
          <CardDescription className="text-slate-300">
            Compare performance of different algorithms on the same grid
          </CardDescription>
        </CardHeader>
        <CardContent>
          {comparisons.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground dark:text-slate-300 dark:text-slate-300">
              <p className="mb-2">No comparisons yet.</p>
              <p className="text-sm">
                Run multiple algorithms to see side-by-side comparisons.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Comparison Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2 dark:text-white">Algorithm</th>
                      <th className="text-right p-2 dark:text-white">Nodes Explored</th>
                      <th className="text-right p-2 dark:text-white">Path Length</th>
                      <th className="text-right p-2 dark:text-white">Time (ms)</th>
                      <th className="text-right p-2 dark:text-white">Max Queue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisons.map((comp, idx) => (
                      <tr key={idx} className="border-b hover:bg-muted/50">
                        <td className="p-2 font-medium dark:text-white">
                          {comp.algorithm.toUpperCase()}
                        </td>
                        <td className="p-2 text-right dark:text-white">
                          {comp.metrics.nodesExplored.toLocaleString()}
                        </td>
                        <td className="p-2 text-right dark:text-white">
                          {comp.metrics.pathLength}
                        </td>
                        <td className="p-2 text-right dark:text-white">
                          {comp.metrics.executionTime.toFixed(2)}
                        </td>
                        <td className="p-2 text-right dark:text-white">
                          {comp.metrics.maxQueueSize}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Bar Chart Comparison */}
              {comparisonData.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium mb-2">Metric Comparison</h4>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={comparisonData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="algorithm" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar
                        dataKey="Nodes Explored"
                        fill="hsl(var(--primary))"
                      />
                      <Bar
                        dataKey="Path Length"
                        fill="hsl(var(--chart-2))"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Efficiency Chart */}
              {efficiencyData.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium mb-2">
                    Efficiency Comparison
                  </h4>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={efficiencyData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="algorithm" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="efficiency"
                        stroke="hsl(var(--chart-3))"
                        name="Nodes/Path Ratio"
                      />
                      <Line
                        type="monotone"
                        dataKey="speed"
                        stroke="hsl(var(--chart-4))"
                        name="Nodes/ms"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              <Button
                variant="outline"
                onClick={() => setComparisons([])}
                className="w-full"
              >
                Clear Comparisons
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-white">How to Compare</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="text-sm text-muted-foreground dark:text-slate-300 space-y-2 list-decimal list-inside">
            <li>Run an algorithm on your grid</li>
            <li>Note the metrics when it completes</li>
            <li>Run a different algorithm on the same grid</li>
            <li>Compare the results side-by-side</li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}

