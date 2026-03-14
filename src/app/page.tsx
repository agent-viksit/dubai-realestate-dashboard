"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { Transaction, FilterState } from "@/types";
import {
  getTransactions,
  getAreaStats,
  getMonthlyVolumes,
  getPriceTrends,
  getMarketIntelligence,
} from "@/data/mock-data";
import { getDateRangeFromPreset } from "@/lib/utils";
import Header from "@/components/Header";
import FilterBar from "@/components/FilterBar";
import MarketIntelligenceCards from "@/components/MarketIntelligenceCards";
import AreaPerformanceGrid from "@/components/AreaPerformanceGrid";
import TransactionVolumeChart from "@/components/TransactionVolumeChart";
import PriceAnalytics from "@/components/PriceAnalytics";
import { CardSkeleton, ChartSkeleton } from "@/components/Skeleton";

// Client-side filtering for live data (mirrors mock-data.ts logic)
function filterTransactions(
  all: Transaction[],
  filters: {
    dateRange?: { start: string; end: string };
    areas?: string[];
    propertyTypes?: string[];
    transactionTypes?: string[];
  }
): Transaction[] {
  let filtered = all;
  if (filters.dateRange) {
    filtered = filtered.filter(
      (t) => t.transaction_date >= filters.dateRange!.start && t.transaction_date <= filters.dateRange!.end
    );
  }
  if (filters.areas?.length) {
    filtered = filtered.filter((t) => filters.areas!.includes(t.area_name));
  }
  if (filters.propertyTypes?.length) {
    filtered = filtered.filter((t) => filters.propertyTypes!.includes(t.property_type));
  }
  if (filters.transactionTypes?.length) {
    filtered = filtered.filter((t) => filters.transactionTypes!.includes(t.transaction_type));
  }
  return filtered;
}

export default function Dashboard() {
  const [filters, setFilters] = useState<FilterState>({
    dateRange: "1y",
    areas: [],
    propertyTypes: [],
    transactionTypes: [],
  });
  const [loading, setLoading] = useState(true);
  const [isLiveData, setIsLiveData] = useState(false);
  const [liveTransactions, setLiveTransactions] = useState<Transaction[]>([]);
  const [totalHits, setTotalHits] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchLiveData = useCallback(async () => {
    try {
      setIsRefreshing(true);
      const res = await fetch("/api/bayut");
      const data = await res.json();

      if (data.success && data.transactions.length > 0) {
        setLiveTransactions(data.transactions);
        setTotalHits(data.totalHits);
        setIsLiveData(true);
      } else {
        // Fallback to mock data
        setIsLiveData(false);
      }
    } catch {
      // Fallback to mock data on any error
      setIsLiveData(false);
    } finally {
      setIsRefreshing(false);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveData();
  }, [fetchLiveData]);

  const handleRefresh = useCallback(() => {
    fetchLiveData();
  }, [fetchLiveData]);

  const dateRange = useMemo(
    () => getDateRangeFromPreset(filters.dateRange),
    [filters.dateRange]
  );

  const transactions = useMemo(() => {
    if (isLiveData && liveTransactions.length > 0) {
      return filterTransactions(liveTransactions, {
        dateRange,
        areas: filters.areas.length > 0 ? filters.areas : undefined,
        propertyTypes: filters.propertyTypes.length > 0 ? filters.propertyTypes : undefined,
        transactionTypes: filters.transactionTypes.length > 0 ? filters.transactionTypes : undefined,
      });
    }
    return getTransactions({
      dateRange,
      areas: filters.areas.length > 0 ? filters.areas : undefined,
      propertyTypes: filters.propertyTypes.length > 0 ? filters.propertyTypes : undefined,
      transactionTypes: filters.transactionTypes.length > 0 ? filters.transactionTypes : undefined,
    });
  }, [isLiveData, liveTransactions, dateRange, filters.areas, filters.propertyTypes, filters.transactionTypes]);

  const areaStats = useMemo(() => getAreaStats(transactions), [transactions]);
  const monthlyVolumes = useMemo(() => getMonthlyVolumes(transactions), [transactions]);
  const priceTrends = useMemo(
    () => getPriceTrends(transactions, filters.areas),
    [transactions, filters.areas]
  );
  const marketIntel = useMemo(() => {
    if (isLiveData && liveTransactions.length > 0) {
      return getMarketIntelligence(liveTransactions);
    }
    return getMarketIntelligence(getTransactions({ dateRange: getDateRangeFromPreset("2y") }));
  }, [isLiveData, liveTransactions]);

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950">
        <Header />
        <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          <div className="h-10 skeleton w-full max-w-3xl rounded-lg" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
          <ChartSkeleton />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ChartSkeleton />
            <ChartSkeleton />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-950">
      <Header
        isLiveData={isLiveData}
        listingsCount={isLiveData ? totalHits : undefined}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
      />
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Filters */}
        <FilterBar filters={filters} onChange={setFilters} />

        {/* Market Intelligence */}
        <MarketIntelligenceCards data={marketIntel} />

        {/* Area Performance */}
        <AreaPerformanceGrid areas={areaStats} />

        {/* Transaction Volume */}
        <TransactionVolumeChart monthlyData={monthlyVolumes} topAreas={areaStats} />

        {/* Price Analytics */}
        <PriceAnalytics priceTrends={priceTrends} areaStats={areaStats} />

        {/* Footer */}
        <footer className="text-center py-6 border-t border-dark-800">
          <p className="text-xs text-dark-600">
            {isLiveData
              ? "Data source: Bayut API — Real Dubai property listings"
              : "Data source: Mock data mimicking Dubai Land Department (DLD) via Dubai Pulse API"}
          </p>
          <p className="text-[10px] text-dark-700 mt-1">
            {isLiveData
              ? `${liveTransactions.length} listings loaded · ${totalHits.toLocaleString()} total available on Bayut`
              : "API unavailable — showing mock data fallback"}
          </p>
        </footer>
      </main>
    </div>
  );
}
