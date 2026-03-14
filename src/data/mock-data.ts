import { Transaction, AreaStats, MonthlyVolume, PriceTrend } from "@/types";

// Dubai areas with realistic base prices (AED per sqft)
const DUBAI_AREAS = [
  { name: "Downtown Dubai", basePriceSqft: 2800, trend: "rising" as const },
  { name: "Dubai Marina", basePriceSqft: 2200, trend: "rising" as const },
  { name: "Palm Jumeirah", basePriceSqft: 3500, trend: "rising" as const },
  { name: "Business Bay", basePriceSqft: 1900, trend: "stable" as const },
  { name: "JBR", basePriceSqft: 2400, trend: "rising" as const },
  { name: "Jumeirah Village Circle", basePriceSqft: 950, trend: "stable" as const },
  { name: "Dubai Hills Estate", basePriceSqft: 1800, trend: "rising" as const },
  { name: "Arabian Ranches", basePriceSqft: 1400, trend: "stable" as const },
  { name: "DAMAC Hills", basePriceSqft: 1100, trend: "falling" as const },
  { name: "Dubai Creek Harbour", basePriceSqft: 2100, trend: "rising" as const },
  { name: "Jumeirah Lakes Towers", basePriceSqft: 1200, trend: "stable" as const },
  { name: "Dubai Silicon Oasis", basePriceSqft: 750, trend: "falling" as const },
  { name: "Al Barsha", basePriceSqft: 1050, trend: "stable" as const },
  { name: "Meydan", basePriceSqft: 1600, trend: "rising" as const },
  { name: "Town Square", basePriceSqft: 800, trend: "falling" as const },
  { name: "Emaar Beachfront", basePriceSqft: 2900, trend: "rising" as const },
];

const BUILDINGS: Record<string, string[]> = {
  "Downtown Dubai": ["Burj Khalifa Residences", "The Address Downtown", "Boulevard Point", "Opera Grand", "Act One Act Two"],
  "Dubai Marina": ["Marina Gate", "Cayan Tower", "Princess Tower", "Damac Heights", "Marina Promenade"],
  "Palm Jumeirah": ["Atlantis The Royal Residences", "One Palm", "Serenia Residences", "FIVE Palm", "Tiara Residences"],
  "Business Bay": ["The Opus", "Paramount Tower", "Damac Towers", "Bay Gate", "Executive Towers"],
  "JBR": ["Rimal", "Murjan", "Bahar", "Shams", "Sadaf"],
  "Dubai Hills Estate": ["Park Heights", "Collective", "Golf Place", "Maple", "Sidra"],
  "Dubai Creek Harbour": ["Creek Rise", "Harbour Gate", "Creek Edge", "Vida Creek Harbour", "Palace Residences"],
  "Emaar Beachfront": ["Beach Vista", "Sunrise Bay", "South Beach", "Grand Bleu Tower", "Marina Vista"],
};

const PROPERTY_TYPES: Transaction["property_type"][] = ["apartment", "villa", "townhouse", "commercial"];
const TRANSACTION_TYPES: Transaction["transaction_type"][] = ["sale", "mortgage"];

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function generateTransactions(): Transaction[] {
  const rand = seededRandom(42);
  const transactions: Transaction[] = [];
  let id = 1;

  // Generate 24 months of data
  for (let monthsAgo = 23; monthsAgo >= 0; monthsAgo--) {
    const date = new Date(2026, 2 - monthsAgo, 1); // Starting from ~2 years ago

    for (const area of DUBAI_AREAS) {
      // More transactions for popular areas
      const baseCount = area.basePriceSqft > 2000 ? 35 : area.basePriceSqft > 1200 ? 25 : 15;
      const count = Math.floor(baseCount * (0.7 + rand() * 0.6));

      for (let i = 0; i < count; i++) {
        const day = Math.floor(1 + rand() * 27);
        const month = date.getMonth();
        const year = date.getFullYear();
        const txDate = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        const propertyType = PROPERTY_TYPES[Math.floor(rand() * 4)];
        const txType = rand() > 0.65 ? "mortgage" : "sale";

        // Vary sqft by property type
        let sqft: number;
        switch (propertyType) {
          case "villa": sqft = 2500 + Math.floor(rand() * 5000); break;
          case "townhouse": sqft = 1800 + Math.floor(rand() * 2000); break;
          case "commercial": sqft = 800 + Math.floor(rand() * 3000); break;
          default: sqft = 500 + Math.floor(rand() * 1800); break;
        }

        // Apply trend to price over time
        let trendMultiplier = 1;
        const monthIndex = 23 - monthsAgo;
        if (area.trend === "rising") trendMultiplier = 1 + monthIndex * 0.008;
        else if (area.trend === "falling") trendMultiplier = 1 - monthIndex * 0.004;
        else trendMultiplier = 1 + (rand() - 0.5) * 0.02;

        const priceSqft = Math.floor(area.basePriceSqft * trendMultiplier * (0.85 + rand() * 0.3));
        const amount = priceSqft * sqft;

        const buildings = BUILDINGS[area.name] || ["Tower A", "Tower B", "Tower C"];
        const building = buildings[Math.floor(rand() * buildings.length)];

        const rooms = propertyType === "commercial" ? "N/A" :
          propertyType === "villa" ? `${3 + Math.floor(rand() * 4)} BR` :
          propertyType === "townhouse" ? `${3 + Math.floor(rand() * 2)} BR` :
          `${Math.floor(rand() * 4)} BR`;

        transactions.push({
          id: `DLD-${String(id++).padStart(7, "0")}`,
          transaction_date: txDate,
          area_name: area.name,
          property_type: propertyType,
          transaction_type: txType,
          amount,
          area_sqft: sqft,
          price_per_sqft: priceSqft,
          rooms: rooms === "0 BR" ? "Studio" : rooms,
          building_name: building,
        });
      }
    }
  }

  return transactions;
}

const ALL_TRANSACTIONS = generateTransactions();

export function getTransactions(filters?: {
  dateRange?: { start: string; end: string };
  areas?: string[];
  propertyTypes?: string[];
  transactionTypes?: string[];
}): Transaction[] {
  let filtered = ALL_TRANSACTIONS;

  if (filters?.dateRange) {
    filtered = filtered.filter(
      (t) => t.transaction_date >= filters.dateRange!.start && t.transaction_date <= filters.dateRange!.end
    );
  }
  if (filters?.areas?.length) {
    filtered = filtered.filter((t) => filters.areas!.includes(t.area_name));
  }
  if (filters?.propertyTypes?.length) {
    filtered = filtered.filter((t) => filters.propertyTypes!.includes(t.property_type));
  }
  if (filters?.transactionTypes?.length) {
    filtered = filtered.filter((t) => filters.transactionTypes!.includes(t.transaction_type));
  }

  return filtered;
}

export function getAreaStats(transactions: Transaction[]): AreaStats[] {
  const areaMap = new Map<string, Transaction[]>();
  transactions.forEach((t) => {
    if (!areaMap.has(t.area_name)) areaMap.set(t.area_name, []);
    areaMap.get(t.area_name)!.push(t);
  });

  // Get date midpoint for splitting into "before" and "after" periods
  const dates = transactions.map((t) => t.transaction_date).sort();
  const midDate = dates[Math.floor(dates.length / 2)] || "";

  return Array.from(areaMap.entries())
    .map(([area_name, txs]) => {
      const firstHalf = txs.filter((t) => t.transaction_date < midDate);
      const secondHalf = txs.filter((t) => t.transaction_date >= midDate);

      const avgPriceFirst = firstHalf.length > 0
        ? firstHalf.reduce((s, t) => s + t.price_per_sqft, 0) / firstHalf.length
        : 0;
      const avgPriceSecond = secondHalf.length > 0
        ? secondHalf.reduce((s, t) => s + t.price_per_sqft, 0) / secondHalf.length
        : 0;

      const priceChange = avgPriceFirst > 0
        ? ((avgPriceSecond - avgPriceFirst) / avgPriceFirst) * 100
        : 0;

      const txChange = firstHalf.length > 0
        ? ((secondHalf.length - firstHalf.length) / firstHalf.length) * 100
        : 0;

      return {
        area_name,
        total_transactions: txs.length,
        avg_price_per_sqft: Math.round(txs.reduce((s, t) => s + t.price_per_sqft, 0) / txs.length),
        avg_transaction_value: Math.round(txs.reduce((s, t) => s + t.amount, 0) / txs.length),
        price_change_pct: Math.round(priceChange * 10) / 10,
        transaction_change_pct: Math.round(txChange * 10) / 10,
        trend: priceChange > 3 ? "rising" as const : priceChange < -3 ? "falling" as const : "stable" as const,
      };
    })
    .sort((a, b) => b.total_transactions - a.total_transactions);
}

export function getMonthlyVolumes(transactions: Transaction[]): MonthlyVolume[] {
  const monthMap = new Map<string, { sales: number; mortgages: number }>();

  transactions.forEach((t) => {
    const month = t.transaction_date.substring(0, 7); // YYYY-MM
    if (!monthMap.has(month)) monthMap.set(month, { sales: 0, mortgages: 0 });
    const entry = monthMap.get(month)!;
    if (t.transaction_type === "sale") entry.sales++;
    else entry.mortgages++;
  });

  return Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, data]) => ({
      month,
      sales: data.sales,
      mortgages: data.mortgages,
      total: data.sales + data.mortgages,
    }));
}

export function getPriceTrends(transactions: Transaction[], areas: string[]): PriceTrend[] {
  const monthAreaMap = new Map<string, Map<string, number[]>>();

  const targetAreas = areas.length > 0 ? areas : DUBAI_AREAS.slice(0, 6).map((a) => a.name);

  transactions
    .filter((t) => targetAreas.includes(t.area_name))
    .forEach((t) => {
      const month = t.transaction_date.substring(0, 7);
      if (!monthAreaMap.has(month)) monthAreaMap.set(month, new Map());
      const areaMap = monthAreaMap.get(month)!;
      if (!areaMap.has(t.area_name)) areaMap.set(t.area_name, []);
      areaMap.get(t.area_name)!.push(t.price_per_sqft);
    });

  return Array.from(monthAreaMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, areaMap]) => {
      const point: PriceTrend = { month };
      targetAreas.forEach((area) => {
        const prices = areaMap.get(area);
        if (prices && prices.length > 0) {
          point[area] = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);
        }
      });
      return point;
    });
}

export function getAllAreas(): string[] {
  return DUBAI_AREAS.map((a) => a.name);
}

export function getMarketIntelligence(transactions: Transaction[]) {
  const now = "2026-03";
  const thisMonth = transactions.filter((t) => t.transaction_date.startsWith(now));
  const lastMonth = transactions.filter((t) => t.transaction_date.startsWith("2026-02"));
  const thisYear = transactions.filter((t) => t.transaction_date.startsWith("2026"));
  const lastYear = transactions.filter((t) => t.transaction_date.startsWith("2025"));

  // Hottest area: most transactions this month
  const areaCountThisMonth = new Map<string, number>();
  thisMonth.forEach((t) => {
    areaCountThisMonth.set(t.area_name, (areaCountThisMonth.get(t.area_name) || 0) + 1);
  });
  const hottestArea = Array.from(areaCountThisMonth.entries())
    .sort((a, b) => b[1] - a[1])[0];

  // Best value: area with biggest price drop YoY
  const areaAvgThisYear = new Map<string, number[]>();
  const areaAvgLastYear = new Map<string, number[]>();
  thisYear.forEach((t) => {
    if (!areaAvgThisYear.has(t.area_name)) areaAvgThisYear.set(t.area_name, []);
    areaAvgThisYear.get(t.area_name)!.push(t.price_per_sqft);
  });
  lastYear.forEach((t) => {
    if (!areaAvgLastYear.has(t.area_name)) areaAvgLastYear.set(t.area_name, []);
    areaAvgLastYear.get(t.area_name)!.push(t.price_per_sqft);
  });

  let bestValueArea = { name: "", change: 0 };
  areaAvgThisYear.forEach((prices, area) => {
    const lastPrices = areaAvgLastYear.get(area);
    if (lastPrices && lastPrices.length > 0) {
      const avgThis = prices.reduce((a, b) => a + b, 0) / prices.length;
      const avgLast = lastPrices.reduce((a, b) => a + b, 0) / lastPrices.length;
      const change = ((avgThis - avgLast) / avgLast) * 100;
      if (change < bestValueArea.change || bestValueArea.name === "") {
        bestValueArea = { name: area, change: Math.round(change * 10) / 10 };
      }
    }
  });

  // Average price change YoY
  const avgPriceThisYear = thisYear.length > 0
    ? thisYear.reduce((s, t) => s + t.price_per_sqft, 0) / thisYear.length
    : 0;
  const avgPriceLastYear = lastYear.length > 0
    ? lastYear.reduce((s, t) => s + t.price_per_sqft, 0) / lastYear.length
    : 0;
  const avgPriceChangeYoY = avgPriceLastYear > 0
    ? Math.round(((avgPriceThisYear - avgPriceLastYear) / avgPriceLastYear) * 1000) / 10
    : 0;

  // Total volume
  const totalAmountThisMonth = thisMonth.reduce((s, t) => s + t.amount, 0);
  const totalAmountLastMonth = lastMonth.reduce((s, t) => s + t.amount, 0);
  const volumeChange = totalAmountLastMonth > 0
    ? Math.round(((totalAmountThisMonth - totalAmountLastMonth) / totalAmountLastMonth) * 1000) / 10
    : 0;

  return {
    hottestArea: hottestArea ? { name: hottestArea[0], count: hottestArea[1] } : { name: "N/A", count: 0 },
    bestValue: bestValueArea,
    totalTransactionsThisMonth: thisMonth.length,
    totalTransactionsThisYear: thisYear.length,
    totalVolumeThisMonth: totalAmountThisMonth,
    volumeChangePct: volumeChange,
    avgPriceChangeYoY,
  };
}
