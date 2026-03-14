"use client";

import { DateRange, PropertyType, TransactionType, FilterState } from "@/types";
import { getAllAreas } from "@/data/mock-data";
import { Calendar, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface FilterBarProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
}

const DATE_RANGES: { value: DateRange; label: string }[] = [
  { value: "3m", label: "3M" },
  { value: "6m", label: "6M" },
  { value: "1y", label: "1Y" },
  { value: "2y", label: "2Y" },
];

const PROPERTY_TYPES: { value: PropertyType; label: string }[] = [
  { value: "apartment", label: "Apartment" },
  { value: "villa", label: "Villa" },
  { value: "townhouse", label: "Townhouse" },
  { value: "commercial", label: "Commercial" },
];

const TRANSACTION_TYPES: { value: TransactionType; label: string }[] = [
  { value: "sale", label: "Sale" },
  { value: "mortgage", label: "Mortgage" },
];

export default function FilterBar({ filters, onChange }: FilterBarProps) {
  const [showAreaPicker, setShowAreaPicker] = useState(false);
  const areas = getAllAreas();

  const toggleArea = (area: string) => {
    const next = filters.areas.includes(area)
      ? filters.areas.filter((a) => a !== area)
      : [...filters.areas, area];
    onChange({ ...filters, areas: next });
  };

  const togglePropertyType = (pt: PropertyType) => {
    const next = filters.propertyTypes.includes(pt)
      ? filters.propertyTypes.filter((p) => p !== pt)
      : [...filters.propertyTypes, pt];
    onChange({ ...filters, propertyTypes: next });
  };

  const toggleTransactionType = (tt: TransactionType) => {
    const next = filters.transactionTypes.includes(tt)
      ? filters.transactionTypes.filter((t) => t !== tt)
      : [...filters.transactionTypes, tt];
    onChange({ ...filters, transactionTypes: next });
  };

  const activeFilterCount =
    filters.areas.length +
    filters.propertyTypes.length +
    filters.transactionTypes.length;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {/* Date Range */}
        <div className="flex items-center gap-1 bg-dark-900 border border-dark-800 rounded-lg p-1">
          <Calendar className="w-3.5 h-3.5 text-dark-500 ml-2" />
          {DATE_RANGES.map((dr) => (
            <button
              key={dr.value}
              onClick={() => onChange({ ...filters, dateRange: dr.value })}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-md transition-all",
                filters.dateRange === dr.value
                  ? "bg-gold-500 text-dark-950"
                  : "text-dark-400 hover:text-white hover:bg-dark-800"
              )}
            >
              {dr.label}
            </button>
          ))}
        </div>

        {/* Property Types */}
        <div className="flex items-center gap-1 bg-dark-900 border border-dark-800 rounded-lg p-1">
          {PROPERTY_TYPES.map((pt) => (
            <button
              key={pt.value}
              onClick={() => togglePropertyType(pt.value)}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-md transition-all",
                filters.propertyTypes.includes(pt.value)
                  ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                  : "text-dark-400 hover:text-white hover:bg-dark-800"
              )}
            >
              {pt.label}
            </button>
          ))}
        </div>

        {/* Transaction Types */}
        <div className="flex items-center gap-1 bg-dark-900 border border-dark-800 rounded-lg p-1">
          {TRANSACTION_TYPES.map((tt) => (
            <button
              key={tt.value}
              onClick={() => toggleTransactionType(tt.value)}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-md transition-all",
                filters.transactionTypes.includes(tt.value)
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                  : "text-dark-400 hover:text-white hover:bg-dark-800"
              )}
            >
              {tt.label}
            </button>
          ))}
        </div>

        {/* Area selector toggle */}
        <button
          onClick={() => setShowAreaPicker(!showAreaPicker)}
          className={cn(
            "flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border transition-all",
            filters.areas.length > 0
              ? "bg-gold-500/10 text-gold-400 border-gold-500/30"
              : "bg-dark-900 text-dark-400 border-dark-800 hover:text-white"
          )}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Areas {filters.areas.length > 0 && `(${filters.areas.length})`}
        </button>

        {activeFilterCount > 0 && (
          <button
            onClick={() => onChange({ ...filters, areas: [], propertyTypes: [], transactionTypes: [] })}
            className="flex items-center gap-1 px-2 py-1.5 text-xs text-dark-500 hover:text-rose-400 transition-colors"
          >
            <X className="w-3 h-3" /> Clear filters
          </button>
        )}
      </div>

      {/* Area picker dropdown */}
      {showAreaPicker && (
        <div className="bg-dark-900 border border-dark-800 rounded-xl p-3 flex flex-wrap gap-2">
          {areas.map((area) => (
            <button
              key={area}
              onClick={() => toggleArea(area)}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-lg border transition-all",
                filters.areas.includes(area)
                  ? "bg-gold-500/15 text-gold-400 border-gold-500/30"
                  : "text-dark-400 border-dark-800 hover:text-white hover:border-dark-600"
              )}
            >
              {area}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
