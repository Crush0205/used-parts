import { NextRequest, NextResponse } from "next/server";
import { searchCraigslist } from "@/lib/scrapers/craigslist";
import { searchEbay } from "@/lib/scrapers/ebay";
import { searchFacebook } from "@/lib/scrapers/facebook";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const make = searchParams.get("make") || "";
  const model = searchParams.get("model") || "";
  const year = searchParams.get("year") || "";
  const part = searchParams.get("part") || "";
  const location = searchParams.get("location") || "";

  if (!make || !model || !year || !part) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const query = `${year} ${make} ${model} ${part}`;

  // Run all scrapers in parallel
  const [craigslistResults, ebayResults, facebookResults] = await Promise.allSettled([
    searchCraigslist(query, location || undefined),
    searchEbay(query),
    searchFacebook(query, location || undefined),
  ]);

  const cl = craigslistResults.status === "fulfilled" ? craigslistResults.value : [];
  const eb = ebayResults.status === "fulfilled" ? ebayResults.value : [];
  const fb = facebookResults.status === "fulfilled" ? facebookResults.value : [];

  // Interleave results: 2 CL, 2 eBay, 1 FB pattern for diversity
  const merged = interleave(cl, eb, fb);

  return NextResponse.json({ results: merged });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function interleave(...arrays: any[][]) {
  const result = [];
  const maxLen = Math.max(...arrays.map(a => a.length));
  for (let i = 0; i < maxLen; i++) {
    for (const arr of arrays) {
      if (i < arr.length) result.push(arr[i]);
    }
  }
  return result;
}
