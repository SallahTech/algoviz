"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlgorithmMetrics } from "@/lib/types";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface MetricsPanelProps {
  metrics: AlgorithmMetrics;
  history?: Array<{ step: number; nodesVisited: number; pathLength: number }>;
}

export function MetricsPanel({ metrics, history = [] }: MetricsPanelProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Performance Metrics</CardTitle>
        <CardDescription>Real-time algorithm performance data</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Nodes Visited</p>
            <p className="text-2xl font-bold">{metrics.nodesVisited}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Path Length</p>
            <p className="text-2xl font-bold">{metrics.pathLength}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Execution Time</p>
            <p className="text-2xl font-bold">{metrics.executionTime.toFixed(2)}ms</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Memory Usage</p>
            <p className="text-2xl font-bold">{metrics.memoryUsage.toFixed(2)}MB</p>
          </div>
        </div>

        {history.length > 0 && (
          <div className="mt-4">
            <h4 className="text-sm font-medium mb-2">Performance Over Time</h4>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={history}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="step" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="nodesVisited"
                  stroke="hsl(var(--primary))"
                  name="Nodes Visited"
                />
                <Line
                  type="monotone"
                  dataKey="pathLength"
                  stroke="hsl(var(--chart-2))"
                  name="Path Length"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

