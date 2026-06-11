export interface PartListing {
  id: string;
  title: string;
  price: string | null;
  location: string | null;
  imageUrl: string | null;
  listingUrl: string;
  source: "craigslist" | "facebook" | "ebay" | "other";
  postedAt: string | null;
}
