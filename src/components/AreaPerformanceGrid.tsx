"use client";

import { AreaStats } from "@/types";
import { formatCurrency, formatNumber, formatPctChange, cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus, MapPin } from "lucide-react";

interface AreaPerformanceGridProps {
  areas: AreaStats[];
}

function getTrendIcon(trend: string) {
  switch (trend) {
    case "rising": return <TrendingUp className="w-4 h-4" />;
    case "falling": return <TrendingDown className="w-4 h-4" />;
    default: return <Minus className="w-4 h-4" />;
  }
}

function getTrendColor(trend: string) {
  switch (trend) {
    case "rising": return { text: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" };
    case "falling": return { text: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/20" };
    default: return { text: "text-gold-400", bg: "bg-gold-500/10", border: "border-gold-500/20" };
  }
}

export default function AreaPerformanceGrid({ areas }: AreaPerformanceGridProps) {
  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-4">
        <MapPin className="w-4 h-4 text-gold-500" />
        <h2 className="text-sm font-semibold text-white">Area Performance Overview</h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {areas.map((area) => {
          const colors = getTrendColor(area.trend);
          return (
            <div
              key={area.area_name}
              className={cn(
                "rounded-lg border p-3 transition-all hover:scale-[1.02] cursor-default",
                colors.border,
                colors.bg
              )}
            >
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-xs font-semibold text-white leading-tight max-w-[140px]">
                  {area.area_name}
                </h3>
                <div className={cn("flex items-center gap-1 text-xs font-medium", colors.text)}>
                  {getTrendIcon(area.trend)}
                  {formatPctChange(area.price_change_pct)}
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-dark-400">Avg/sqft</span>
                  <span className="text-dark-200 font-medium">
                    AED {formatNumber(area.avg_price_per_sqft)}
                  </span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-dark-400">Avg value</span>
                  <span className="text-dark-200 font-medium">
                    {formatCurrency(area.avg_transaction_value, true)}
                  </span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-dark-400">Transactions</span>
                  <span className="text-dark-200 font-medium">
                    {formatNumber(area.total_transactions)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
