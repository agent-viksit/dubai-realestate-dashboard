"use client";

import { PriceTrend, AreaStats } from "@/types";
import { formatMonth, formatNumber, CHART_COLORS, cn, formatCurrency } from "@/lib/utils";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp } from "lucide-react";

interface PriceAnalyticsProps {
  priceTrends: PriceTrend[];
  areaStats: AreaStats[];
}

function PriceTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string; color: string }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-dark-850 border border-dark-700 rounded-lg px-3 py-2 shadow-xl">
      <p className="text-xs text-dark-400 mb-1">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="text-xs font-medium" style={{ color: entry.color }}>
          {entry.name}: AED {formatNumber(entry.value)}/sqft
        </p>
      ))}
    </div>
  );
}

export default function PriceAnalytics({ priceTrends, areaStats }: PriceAnalyticsProps) {
  const chartData = priceTrends.map((d) => ({
    ...d,
    month: formatMonth(d.month),
  }));

  // Get area names from the trend data (excluding 'month')
  const areaNames = priceTrends.length > 0
    ? Object.keys(priceTrends[0]).filter((k) => k !== "month")
    : [];

  // Heatmap data: sorted by avg price per sqft
  const heatmapAreas = [...areaStats].sort((a, b) => b.avg_price_per_sqft - a.avg_price_per_sqft);
  const maxPrice = heatmapAreas[0]?.avg_price_per_sqft || 1;
  const minPrice = heatmapAreas[heatmapAreas.length - 1]?.avg_price_per_sqft || 0;

  function getHeatColor(price: number): string {
    const ratio = (price - minPrice) / (maxPrice - minPrice || 1);
    if (ratio > 0.75) return "bg-rose-500/30 border-rose-500/30";
    if (ratio > 0.5) return "bg-orange-500/20 border-orange-500/30";
    if (ratio > 0.25) return "bg-gold-500/15 border-gold-500/25";
    return "bg-emerald-500/10 border-emerald-500/20";
  }

  function getHeatText(price: number): string {
    const ratio = (price - minPrice) / (maxPrice - minPrice || 1);
    if (ratio > 0.75) return "text-rose-300";
    if (ratio > 0.5) return "text-orange-300";
    if (ratio > 0.25) return "text-gold-300";
    return "text-emerald-300";
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
      {/* Price per sqft trend lines */}
      <div className="card lg:col-span-3">
        <div className="flex items-center gap-2 mb-1">
          <TrendingUp className="w-4 h-4 text-gold-500" />
          <h2 className="text-sm font-semibold text-white">Price per Sqft Trends</h2>
        </div>
        <p className="text-[11px] text-dark-500 mb-4">Average price per sqft by area over time</p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -10 }}>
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
                tickFormatter={(v: number) => `${(v / 1000).toFixed(1)}K`}
              />
              <Tooltip content={<PriceTooltip />} />
              {areaNames.map((area, i) => (
                <Line
                  key={area}
                  type="monotone"
                  dataKey={area}
                  name={area}
                  stroke={CHART_COLORS[i % CHART_COLORS.length]}
                  strokeWidth={2}
                  dot={false}
                  connectNulls
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
        {/* Legend */}
        <div className="flex flex-wrap gap-3 mt-3 px-1">
          {areaNames.map((area, i) => (
            <div key={area} className="flex items-center gap-1.5">
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
              />
              <span className="text-[10px] text-dark-400">{area}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Price heatmap */}
      <div className="card lg:col-span-2">
        <div className="flex items-center gap-2 mb-1">
          <TrendingUp className="w-4 h-4 text-gold-500" />
          <h2 className="text-sm font-semibold text-white">Price Heatmap</h2>
        </div>
        <p className="text-[11px] text-dark-500 mb-4">Average price per sqft across areas</p>
        <div className="space-y-1.5 max-h-80 overflow-y-auto pr-1">
          {heatmapAreas.map((area) => (
            <div
              key={area.area_name}
              className={cn(
                "flex items-center justify-between rounded-lg border px-3 py-2",
                getHeatColor(area.avg_price_per_sqft)
              )}
            >
              <span className="text-xs text-dark-200 font-medium truncate max-w-[140px]">
                {area.area_name}
              </span>
              <span className={cn("text-xs font-semibold tabular-nums", getHeatText(area.avg_price_per_sqft))}>
                AED {formatNumber(area.avg_price_per_sqft)}
              </span>
            </div>
          ))}
        </div>
        {/* Heatmap legend */}
        <div className="flex items-center justify-between mt-3 px-1">
          <span className="text-[10px] text-emerald-400">Lower</span>
          <div className="flex-1 mx-2 h-1.5 rounded-full bg-gradient-to-r from-emerald-500/30 via-gold-500/30 to-rose-500/30" />
          <span className="text-[10px] text-rose-400">Higher</span>
        </div>
      </div>
    </div>
  );
}
