import axios from "axios";
import * as cheerio from "cheerio";
import { PartListing } from "@/types/listing";
import { v4 as uuidv4 } from "uuid";

// Craigslist regional subdomains — we try a few if no location given
const DEFAULT_REGIONS = ["losangeles", "sfbay", "chicago", "newyork", "dallas", "seattle", "atlanta"];

function buildCraigslistUrl(region: string, query: string): string {
  return `https://${region}.craigslist.org/search/pta?query=${encodeURIComponent(query)}&sort=date`;
}

export async function searchCraigslist(
  query: string,
  location?: string
): Promise<PartListing[]> {
  const regions = location
    ? [locationToRegion(location), ...DEFAULT_REGIONS.slice(0, 2)]
    : DEFAULT_REGIONS.slice(0, 3);

  const results: PartListing[] = [];

  for (const region of [...new Set(regions)]) {
    try {
      const url = buildCraigslistUrl(region, query);
      const { data } = await axios.get(url, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; UsedPartsFinder/1.0)" },
        timeout: 8000,
      });
      const $ = cheerio.load(data);

      $("li.cl-static-search-result, div.result-row").each((_, el) => {
        const $el = $(el);
        const titleEl = $el.find("div.title, a.result-title, .posting-title .label").first();
        const title = titleEl.text().trim();
        const href = $el.find("a").attr("href") || titleEl.attr("href") || "";
        const listingUrl = href.startsWith("http") ? href : `https://${region}.craigslist.org${href}`;
        const priceText = $el.find(".priceinfo, span.result-price").first().text().trim();
        const price = priceText || null;
        const locationText = $el.find("div.location, span.result-hood").first().text().trim().replace(/[()]/g, "");
        const imgSrc = $el.find("img").attr("src") || $el.find("img").attr("data-src") || null;
        const imgUrl = imgSrc ? normalizeImageUrl(imgSrc) : null;
        const postedText = $el.find("time").attr("datetime") || null;

        if (title && listingUrl) {
          results.push({
            id: uuidv4(),
            title,
            price,
            location: locationText || region,
            imageUrl: imgUrl,
            listingUrl,
            source: "craigslist",
            postedAt: postedText ? new Date(postedText).toLocaleDateString() : null,
          });
        }
      });

      if (results.length >= 12) break;
    } catch {
      // skip failed region
    }
  }

  return results.slice(0, 20);
}

function normalizeImageUrl(src: string): string {
  if (src.includes("600x450")) return src;
  return src.replace(/\d+x\d+/, "600x450");
}

function locationToRegion(location: string): string {
  const lower = location.toLowerCase();
  if (lower.includes("los angeles") || lower.includes("la")) return "losangeles";
  if (lower.includes("san francisco") || lower.includes("sf") || lower.includes("bay")) return "sfbay";
  if (lower.includes("new york") || lower.includes("nyc")) return "newyork";
  if (lower.includes("chicago")) return "chicago";
  if (lower.includes("dallas") || lower.includes("fort worth")) return "dallas";
  if (lower.includes("seattle")) return "seattle";
  if (lower.includes("atlanta")) return "atlanta";
  if (lower.includes("miami")) return "miami";
  if (lower.includes("houston")) return "houston";
  if (lower.includes("phoenix")) return "phoenix";
  if (lower.includes("denver")) return "denver";
  if (lower.includes("portland")) return "portland";
  if (lower.includes("minneapolis")) return "minneapolis";
  return "losangeles";
}
