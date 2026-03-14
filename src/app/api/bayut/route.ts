import { NextResponse } from "next/server";
import { fetchBayutListings } from "@/lib/bayut-api";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { transactions, totalHits } = await fetchBayutListings(8, "for-sale");

    return NextResponse.json({
      success: true,
      transactions,
      totalHits,
      fetchedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Bayut API error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to fetch from Bayut API",
        transactions: [],
        totalHits: 0,
      },
      { status: 500 }
    );
  }
}
