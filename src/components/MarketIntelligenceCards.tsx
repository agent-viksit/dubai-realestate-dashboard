"use client";

import { Flame, TrendingDown, BarChart3, Activity } from "lucide-react";
import { formatCurrency, formatNumber, formatPctChange } from "@/lib/utils";

interface MarketIntelligenceProps {
  data: {
    hottestArea: { name: string; count: number };
    bestValue: { name: string; change: number };
    totalTransactionsThisMonth: number;
    totalTransactionsThisYear: number;
    totalVolumeThisMonth: number;
    volumeChangePct: number;
    avgPriceChangeYoY: number;
  };
}

export default function MarketIntelligenceCards({ data }: MarketIntelligenceProps) {
  const cards = [
    {
      title: "Hottest Area",
      subtitle: "Most transactions this month",
      value: data.hottestArea.name,
      detail: `${data.hottestArea.count} transactions`,
      icon: Flame,
      iconColor: "text-orange-400",
      iconBg: "bg-orange-500/10",
      accent: "border-l-orange-500",
    },
    {
      title: "Best Value vs Last Year",
      subtitle: "Largest price decrease YoY",
      value: data.bestValue.name,
      detail: `${formatPctChange(data.bestValue.change)} avg price/sqft`,
      icon: TrendingDown,
      iconColor: "text-emerald-400",
      iconBg: "bg-emerald-500/10",
      accent: "border-l-emerald-500",
    },
    {
      title: "Monthly Volume",
      subtitle: `${formatNumber(data.totalTransactionsThisMonth)} transactions`,
      value: formatCurrency(data.totalVolumeThisMonth, true),
      detail: `${formatPctChange(data.volumeChangePct)} vs last month`,
      icon: BarChart3,
      iconColor: "text-blue-400",
      iconBg: "bg-blue-500/10",
      accent: "border-l-blue-500",
    },
    {
      title: "Avg Price Change YoY",
      subtitle: `${formatNumber(data.totalTransactionsThisYear)} transactions in 2026`,
      value: formatPctChange(data.avgPriceChangeYoY),
      detail: "Average price per sqft change",
      icon: Activity,
      iconColor: data.avgPriceChangeYoY >= 0 ? "text-emerald-400" : "text-rose-400",
      iconBg: data.avgPriceChangeYoY >= 0 ? "bg-emerald-500/10" : "bg-rose-500/10",
      accent: data.avgPriceChangeYoY >= 0 ? "border-l-emerald-500" : "border-l-rose-500",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.title}
          className={`card-hover border-l-2 ${card.accent}`}
        >
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="stat-label">{card.title}</p>
              <p className="text-[11px] text-dark-500 mt-0.5">{card.subtitle}</p>
            </div>
            <div className={`w-8 h-8 rounded-lg ${card.iconBg} flex items-center justify-center`}>
              <card.icon className={`w-4 h-4 ${card.iconColor}`} />
            </div>
          </div>
          <p className="stat-value">{card.value}</p>
          <p className="text-xs text-dark-400 mt-1">{card.detail}</p>
        </div>
      ))}
    </div>
  );
}
