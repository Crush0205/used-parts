import axios from "axios";
import * as cheerio from "cheerio";
import { PartListing } from "@/types/listing";
import { v4 as uuidv4 } from "uuid";

/**
 * Facebook Marketplace requires login and blocks scrapers.
 * We use a Google search targeted at marketplace.facebook.com to surface
 * public listing cards indexed by Google, then deep-link directly.
 */
export async function searchFacebook(query: string, location?: string): Promise<PartListing[]> {
  const locationClause = location ? ` near ${location}` : "";
  const googleQuery = `site:facebook.com/marketplace "${query}"${locationClause} used car part`;
  const url = `https://www.google.com/search?q=${encodeURIComponent(googleQuery)}&num=10&hl=en`;

  try {
    const { data } = await axios.get(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml",
        "Accept-Language": "en-US,en;q=0.9",
      },
      timeout: 8000,
    });

    const $ = cheerio.load(data);
    const results: PartListing[] = [];

    $("div.g, div[data-hveid]").each((_, el) => {
      const $el = $(el);
      const linkEl = $el.find("a[href*='facebook.com/marketplace']").first();
      const href = linkEl.attr("href") || "";
      if (!href) return;

      // Clean Google redirect URL
      const listingUrl = href.startsWith("/url?")
        ? new URLSearchParams(href.slice(5)).get("q") || href
        : href;

      const title = $el.find("h3").first().text().trim();
      if (!title) return;

      // Try to parse price from snippet
      const snippet = $el.find("div[style], .VwiC3b, span.aCOpRe").text();
      const priceMatch = snippet.match(/\$[\d,]+/);
      const price = priceMatch ? priceMatch[0] : null;

      results.push({
        id: uuidv4(),
        title,
        price,
        location: location || null,
        imageUrl: null,
        listingUrl,
        source: "facebook",
        postedAt: null,
      });
    });

    return results.slice(0, 8);
  } catch {
    return [];
  }
}
