"use client";

import { Building2, RefreshCw } from "lucide-react";

interface HeaderProps {
  isLiveData?: boolean;
  listingsCount?: number;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export default function Header({ isLiveData, listingsCount, onRefresh, isRefreshing }: HeaderProps) {
  return (
    <header className="border-b border-dark-800 bg-dark-950/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center">
            <Building2 className="w-5 h-5 text-dark-950" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">
              Dubai <span className="gold-gradient">RE Analytics</span>
            </h1>
            <p className="text-[10px] text-dark-500 uppercase tracking-widest -mt-0.5">
              DLD Transaction Dashboard
            </p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-3">
          {isLiveData ? (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                LIVE DATA
              </span>
              {listingsCount !== undefined && listingsCount > 0 && (
                <span className="text-xs text-dark-400">
                  {listingsCount.toLocaleString()} listings via Bayut
                </span>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-dark-500">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-dark-800 text-dark-400 border border-dark-700">
                MOCK DATA
              </span>
            </div>
          )}
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
                bg-dark-800 hover:bg-dark-700 text-dark-300 hover:text-white
                border border-dark-700 hover:border-dark-600 transition-all
                disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
