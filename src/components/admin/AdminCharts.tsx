"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatIDR, formatShortIDR } from "@/lib/currency";

export function AdminAttendanceChart({
  data,
}: {
  data: { date: string; reformer: number; yoga: number; recovery: number }[];
}) {
  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.08)" />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#000000" }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#000000" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#F6F1E7",
              borderColor: "rgba(0,0,0,0.12)",
              borderRadius: "12px",
              fontSize: "12px",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          <Bar dataKey="reformer" name="Reformer" fill="#BB9C84" radius={[4, 4, 0, 0]} />
          <Bar dataKey="yoga" name="Yoga" fill="#C9B5A0" radius={[4, 4, 0, 0]} />
          <Bar dataKey="recovery" name="Recovery" fill="#5B3415" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AdminRevenueChart({
  data,
}: {
  data: { label: string; amountIDR: number }[];
}) {
  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 12, left: 6, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.08)" />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#000000" }} />
          <YAxis
            tickFormatter={(v: number) => formatShortIDR(v)}
            tick={{ fontSize: 10, fill: "#000000" }}
            width={62}
          />
          <Tooltip
            formatter={(val: number) => formatIDR(val)}
            contentStyle={{
              backgroundColor: "#F6F1E7",
              borderColor: "rgba(0,0,0,0.12)",
              borderRadius: "12px",
              fontSize: "12px",
            }}
          />
          <Area
            type="monotone"
            dataKey="amountIDR"
            name="Revenue (IDR)"
            stroke="#5B3415"
            fill="#BB9C84"
            fillOpacity={0.45}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

