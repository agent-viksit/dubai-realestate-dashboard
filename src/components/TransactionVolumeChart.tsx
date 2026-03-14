"use client";

import { MonthlyVolume, AreaStats } from "@/types";
import { formatMonth, formatNumber, CHART_COLORS } from "@/lib/utils";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import { BarChart3 } from "lucide-react";

interface TransactionVolumeChartProps {
  monthlyData: MonthlyVolume[];
  topAreas: AreaStats[];
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string; color: string }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-dark-850 border border-dark-700 rounded-lg px-3 py-2 shadow-xl">
      <p className="text-xs text-dark-400 mb-1">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="text-xs font-medium" style={{ color: entry.color }}>
          {entry.name}: {formatNumber(entry.value)}
        </p>
      ))}
    </div>
  );
}

export default function TransactionVolumeChart({ monthlyData, topAreas }: TransactionVolumeChartProps) {
  const chartData = monthlyData.map((d) => ({
    ...d,
    month: formatMonth(d.month),
  }));

  const top10 = topAreas.slice(0, 10);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
      {/* Line/area chart - transaction volume over time */}
      <div className="card lg:col-span-3">
        <div className="flex items-center gap-2 mb-1">
          <BarChart3 className="w-4 h-4 text-gold-500" />
          <h2 className="text-sm font-semibold text-white">Transaction Volume Over Time</h2>
        </div>
        <p className="text-[11px] text-dark-500 mb-4">Monthly sales and mortgage transactions</p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -10 }}>
              <defs>
                <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis
                dataKey="month"
                tick={{ fill: "#94a3b8", fontSize: 11 }}
                axisLine={{ stroke: "#334155" }}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fill: "#94a3b8", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => formatNumber(v, true)}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="sales"
                name="Sales"
                stroke="#f59e0b"
                strokeWidth={2}
                fill="url(#goldGrad)"
              />
              <Area
                type="monotone"
                dataKey="mortgages"
                name="Mortgages"
                stroke="#3b82f6"
                strokeWidth={2}
                fill="url(#blueGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bar chart - top 10 areas */}
      <div className="card lg:col-span-2">
        <div className="flex items-center gap-2 mb-1">
          <BarChart3 className="w-4 h-4 text-gold-500" />
          <h2 className="text-sm font-semibold text-white">Top Areas by Volume</h2>
        </div>
        <p className="text-[11px] text-dark-500 mb-4">Transaction count by area</p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={top10}
              layout="vertical"
              margin={{ top: 0, right: 10, bottom: 0, left: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fill: "#94a3b8", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="area_name"
                width={110}
                tick={{ fill: "#e2e8f0", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="total_transactions" name="Transactions" radius={[0, 4, 4, 0]}>
                {top10.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} fillOpacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
