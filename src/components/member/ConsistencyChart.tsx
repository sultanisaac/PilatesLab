"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ConsistencyWeek } from "@/lib/types";

export function ConsistencyChart({ data }: { data: ConsistencyWeek[] }) {
  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.08)" />
          <XAxis dataKey="week" tick={{ fontSize: 12, fill: "#000000" }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#000000" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#F6F1E7",
              borderColor: "rgba(0,0,0,0.12)",
              borderRadius: "12px",
              fontSize: "12px",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          <Bar dataKey="reformer" stackId="a" name="Reformer" fill="#BB9C84" radius={[0, 0, 0, 0]} />
          <Bar dataKey="yoga" stackId="a" name="Yoga" fill="#C9B5A0" radius={[0, 0, 0, 0]} />
          <Bar dataKey="recovery" stackId="a" name="Recovery" fill="#5B3415" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

