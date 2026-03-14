export interface Transaction {
  id: string;
  transaction_date: string;
  area_name: string;
  property_type: "apartment" | "villa" | "townhouse" | "commercial";
  transaction_type: "sale" | "mortgage";
  amount: number;
  area_sqft: number;
  price_per_sqft: number;
  rooms: string;
  building_name: string;
}

export interface AreaStats {
  area_name: string;
  total_transactions: number;
  avg_price_per_sqft: number;
  avg_transaction_value: number;
  price_change_pct: number;
  transaction_change_pct: number;
  trend: "rising" | "falling" | "stable";
}

export interface MonthlyVolume {
  month: string;
  sales: number;
  mortgages: number;
  total: number;
}

export interface PriceTrend {
  month: string;
  [area: string]: string | number;
}

export type DateRange = "3m" | "6m" | "1y" | "2y" | "custom";
export type PropertyType = "apartment" | "villa" | "townhouse" | "commercial";
export type TransactionType = "sale" | "mortgage";

export interface FilterState {
  dateRange: DateRange;
  areas: string[];
  propertyTypes: PropertyType[];
  transactionTypes: TransactionType[];
}
