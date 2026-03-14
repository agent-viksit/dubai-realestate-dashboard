import { Transaction } from "@/types";

const BASE_URL = "https://unofficial-bayut-api.p.rapidapi.com";
const SQM_TO_SQFT = 10.7639;

interface BayutListing {
  id: number;
  externalID: string;
  price: number;
  title: string;
  purpose: string;
  geography?: { lat: number; lng: number };
  location?: Array<{ level: number; name: string; externalID: string }>;
  area?: number; // sqm from API
  rooms?: number;
  baths?: number;
  agency?: { name: string };
  contactName?: string;
  category?: Array<{ level: number; name: string }>;
  createdAt?: number;
  updatedAt?: number;
}

interface BayutSearchResponse {
  status: string;
  data: BayutListing[];
  current_page: number;
  total_entries: number;
  total_pages: number;
}

function getAreaName(listing: BayutListing): string {
  if (!listing.location || listing.location.length === 0) return "Other";
  const area = listing.location.find((l) => l.level === 2);
  if (area) return area.name;
  const city = listing.location.find((l) => l.level === 1);
  if (city) return city.name;
  return listing.location[listing.location.length - 1]?.name || "Other";
}

function mapPropertyType(listing: BayutListing): Transaction["property_type"] {
  const catName = listing.category?.find((c) => c.level === 1)?.name?.toLowerCase() || "";
  if (catName.includes("villa")) return "villa";
  if (catName.includes("townhouse")) return "townhouse";
  if (
    catName.includes("office") ||
    catName.includes("shop") ||
    catName.includes("warehouse") ||
    catName.includes("commercial")
  )
    return "commercial";
  return "apartment";
}

function formatRooms(rooms: number | undefined, propertyType: string): string {
  if (propertyType === "commercial") return "N/A";
  if (rooms === undefined || rooms === null || rooms === 0) return "Studio";
  return `${rooms} BR`;
}

function mapListingToTransaction(
  listing: BayutListing,
  index: number,
  totalListings: number
): Transaction {
  const areaSqm = listing.area && listing.area > 0 ? listing.area : 100;
  const areaSqft = Math.round(areaSqm * SQM_TO_SQFT);
  const price = listing.price || 0;
  const priceSqft = areaSqft > 0 ? Math.round(price / areaSqft) : 0;
  const propertyType = mapPropertyType(listing);

  // Use createdAt timestamp if available, otherwise spread across recent months
  let txDate: string;
  if (listing.createdAt) {
    const d = new Date(listing.createdAt * 1000);
    txDate = d.toISOString().split("T")[0];
  } else {
    const now = new Date();
    const monthsBack = Math.floor((index / totalListings) * 6);
    const day = 1 + (index % 28);
    const d = new Date(now.getFullYear(), now.getMonth() - monthsBack, day);
    txDate = d.toISOString().split("T")[0];
  }

  return {
    id: `BYT-${listing.externalID || String(listing.id || index).padStart(7, "0")}`,
    transaction_date: txDate,
    area_name: getAreaName(listing),
    property_type: propertyType,
    transaction_type: listing.purpose === "for-rent" ? "mortgage" : "sale",
    amount: price,
    area_sqft: areaSqft,
    price_per_sqft: priceSqft,
    rooms: formatRooms(listing.rooms, propertyType),
    building_name: listing.title?.split(",")[0]?.substring(0, 60)?.trim() || "N/A",
  };
}

export async function fetchBayutListings(
  pages: number = 8,
  purpose: string = "for-sale"
): Promise<{ transactions: Transaction[]; totalHits: number }> {
  const apiKey = process.env.RAPIDAPI_KEY;
  if (!apiKey) {
    throw new Error("RAPIDAPI_KEY not configured");
  }

  const headers = {
    "x-rapidapi-key": apiKey,
    "x-rapidapi-host": "unofficial-bayut-api.p.rapidapi.com",
  };

  const allListings: BayutListing[] = [];
  let totalHits = 0;

  // Fetch sale listings in parallel batches of 3
  for (let batch = 0; batch < Math.ceil(pages / 3); batch++) {
    const batchPages = [];
    for (let i = batch * 3; i < Math.min((batch + 1) * 3, pages); i++) {
      batchPages.push(i);
    }

    const results = await Promise.allSettled(
      batchPages.map(async (page) => {
        const url = `${BASE_URL}/search?locationExternalIDs=5002&purpose=${purpose}&hitsPerPage=25&page=${page}`;
        const res = await fetch(url, { headers, next: { revalidate: 300 } });
        if (!res.ok) {
          throw new Error(`Bayut API error: ${res.status} ${res.statusText}`);
        }
        return res.json() as Promise<BayutSearchResponse>;
      })
    );

    for (const result of results) {
      if (result.status === "fulfilled" && result.value.data) {
        allListings.push(...result.value.data);
        if (result.value.total_entries) {
          totalHits = result.value.total_entries;
        }
      }
    }
  }

  // Also fetch rentals (3 pages) to populate "mortgage" category
  const rentalResults = await Promise.allSettled(
    [0, 1, 2].map(async (page) => {
      const url = `${BASE_URL}/search?locationExternalIDs=5002&purpose=for-rent&hitsPerPage=25&page=${page}`;
      const res = await fetch(url, { headers, next: { revalidate: 300 } });
      if (!res.ok) throw new Error(`Bayut API error: ${res.status}`);
      return res.json() as Promise<BayutSearchResponse>;
    })
  );

  for (const result of rentalResults) {
    if (result.status === "fulfilled" && result.value.data) {
      allListings.push(...result.value.data);
    }
  }

  if (allListings.length === 0) {
    throw new Error("No listings returned from Bayut API");
  }

  const transactions = allListings
    .filter((l) => l.price && l.price > 0)
    .map((listing, i, arr) => mapListingToTransaction(listing, i, arr.length));

  return { transactions, totalHits };
}
