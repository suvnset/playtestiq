"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type EventVolumeChartProps = {
  data: { label: string; events: number }[];
  unit: string;
};

const tick = { fill: "#4e5c53", fontSize: 13 };

export function EventVolumeChart({ data, unit }: EventVolumeChartProps) {
  const total = data.reduce((sum, point) => sum + point.events, 0);

  return (
    <div className="h-[260px] w-full" role="img" aria-label={`${total} events, shown per ${unit}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 0, left: -14, bottom: 0 }} barCategoryGap={data.length > 20 ? 2 : "22%"}>
          <CartesianGrid vertical={false} stroke="#c6d0c4" />
          <XAxis dataKey="label" axisLine={{ stroke: "#93a398" }} tickLine={false} tick={tick} minTickGap={24} dy={6} />
          <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={tick} />
          <Tooltip
            cursor={{ fill: "#17231c", fillOpacity: 0.07 }}
            contentStyle={{ border: 0, backgroundColor: "#17231c", color: "#fff", fontSize: 14, padding: "8px 12px" }}
            labelStyle={{ color: "#a3b3a7" }}
            itemStyle={{ color: "#fff", fontWeight: 700 }}
            separator=" "
            formatter={(value) => [`${value} events`, ""]}
          />
          <Bar dataKey="events" fill="#17231c" maxBarSize={44} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
