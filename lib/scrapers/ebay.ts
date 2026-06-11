import axios from "axios";
import * as cheerio from "cheerio";
import { PartListing } from "@/types/listing";
import { v4 as uuidv4 } from "uuid";

export async function searchEbay(query: string): Promise<PartListing[]> {
  const url = `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(query)}&_sacat=6030&LH_ItemCondition=3000&_sop=10`;

  try {
    const { data } = await axios.get(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
      },
      timeout: 10000,
    });

    const $ = cheerio.load(data);
    const results: PartListing[] = [];

    $("li.s-item").each((_, el) => {
      const $el = $(el);
      const title = $el.find(".s-item__title").first().text().trim();
      if (!title || title === "Shop on eBay") return;

      const listingUrl = $el.find("a.s-item__link").attr("href") || "";
      const priceText = $el.find(".s-item__price").first().text().trim();
      const price = priceText || null;
      const locationText = $el.find(".s-item__location, .s-item__itemLocation").first().text().replace("From ", "").trim();
      const imgSrc = $el.find("img.s-item__image-img").attr("src") || $el.find("img").attr("src") || null;
      const imgUrl = imgSrc && !imgSrc.includes("s-l64") ? imgSrc.replace("s-l225", "s-l500") : imgSrc;
      const postedText = $el.find(".s-item__listingDate").text().trim() || null;

      if (listingUrl) {
        results.push({
          id: uuidv4(),
          title,
          price,
          location: locationText || null,
          imageUrl: imgUrl,
          listingUrl,
          source: "ebay",
          postedAt: postedText,
        });
      }
    });

    return results.slice(0, 15);
  } catch {
    return [];
  }
}
