"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type TopEventsChartProps = {
  data: { eventName: string; count: number }[];
};

export function TopEventsChart({ data }: TopEventsChartProps) {
  if (data.length === 0) {
    return <div className="flex h-[232px] items-center justify-center border border-white/10 font-mono text-xs uppercase tracking-wider text-white/40">Waiting for event data</div>;
  }

  const chartData = [...data].reverse();

  return (
    <div className="h-[232px] w-full" role="img" aria-label="Most common gameplay events">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} layout="vertical" margin={{ top: 3, right: 10, left: 2, bottom: 3 }}>
          <CartesianGrid horizontal={false} stroke="#ffffff" strokeOpacity={0.09} />
          <XAxis type="number" allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#a8b3a5", fontSize: 9, fontFamily: "monospace" }} />
          <YAxis type="category" dataKey="eventName" width={112} axisLine={false} tickLine={false} tick={{ fill: "#d7ddce", fontSize: 9, fontFamily: "monospace" }} tickFormatter={(value: string) => value.replaceAll("_", " ")} />
          <Tooltip cursor={{ fill: "#ffffff", fillOpacity: 0.05 }} contentStyle={{ border: "1px solid #59604f", borderRadius: 2, backgroundColor: "#202720", color: "#f4f1df", fontSize: 11, fontFamily: "monospace" }} labelStyle={{ color: "#d9f45b", fontWeight: 700, textTransform: "capitalize" }} formatter={(value) => [`${value} events`, "TOTAL"]} labelFormatter={(label) => String(label).replaceAll("_", " ")} />
          <Bar dataKey="count" fill="#d6ef4f" radius={[0, 0, 0, 0]} maxBarSize={15} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
