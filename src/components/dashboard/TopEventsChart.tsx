"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// data shape expected by the top events bar chart
type TopEventsChartProps = {
  data: {
    eventName: string;
    count: number;
  }[];
};

export function TopEventsChart({ data }: TopEventsChartProps) {
  return (
    <div className="h-80 w-full">
      {/* lets the chart fill the space given by its parent */}
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          {/* uses the event name for labels along the bottom */}
          <XAxis dataKey="eventName" />
          {/* keeps the count axis on whole numbers */}
          <YAxis allowDecimals={false} />
          {/* shows exact values when hovering over a bar */}
          <Tooltip />
          {/* draws one bar for each event count */}
          <Bar dataKey="count" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
