"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";

interface MetricChartProps {
  data: Array<{ step: number; metrics: any; timestamp: number }>;
  title?: string;
}

/**
 * MetricChart - Visualize metrics over time
 */
export function MetricChart({ data, title = "Metrics Over Time" }: MetricChartProps) {
  const chartData = data.map((d) => ({
    step: d.step,
    "Nodes Explored": d.metrics.nodesExplored,
    "Nodes Visited": d.metrics.nodesVisited,
    "Path Length": d.metrics.pathLength,
    "Queue Size": d.metrics.maxQueueSize,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-white">{title}</CardTitle>
        <CardDescription className="text-slate-300">Algorithm performance over execution steps</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="step" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Area
              type="monotone"
              dataKey="Nodes Explored"
              stackId="1"
              stroke="hsl(var(--primary))"
              fill="hsl(var(--primary) / 0.6)"
            />
            <Area
              type="monotone"
              dataKey="Nodes Visited"
              stackId="1"
              stroke="hsl(var(--chart-2))"
              fill="hsl(var(--chart-2) / 0.6)"
            />
            <Line
              type="monotone"
              dataKey="Path Length"
              stroke="hsl(var(--chart-3))"
              strokeWidth={3}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="Queue Size"
              stroke="hsl(var(--chart-4))"
              strokeWidth={2}
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

