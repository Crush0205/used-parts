"use client";

import { PartListing } from "@/types/listing";
import Image from "next/image";

const SOURCE_LABELS: Record<PartListing["source"], { label: string; color: string }> = {
  craigslist: { label: "Craigslist", color: "bg-purple-900 text-purple-300" },
  facebook:   { label: "Facebook", color: "bg-blue-900 text-blue-300" },
  ebay:       { label: "eBay", color: "bg-yellow-900 text-yellow-300" },
  other:      { label: "Other", color: "bg-slate-700 text-slate-300" },
};

interface Props {
  results: PartListing[];
}

export default function ResultsGrid({ results }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {results.map(item => (
        <a
          key={item.id}
          href={item.listingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group bg-slate-900 border border-slate-800 rounded-xl overflow-hidden hover:border-blue-600 transition-all hover:shadow-lg hover:shadow-blue-950"
        >
          {/* Image */}
          <div className="relative w-full h-44 bg-slate-800">
            {item.imageUrl ? (
              <Image
                src={item.imageUrl}
                alt={item.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                unoptimized
              />
            ) : (
              <div className="flex items-center justify-center h-full text-4xl text-slate-600">🔩</div>
            )}
            {/* Source badge */}
            <span className={`absolute top-2 left-2 text-xs font-semibold px-2 py-0.5 rounded-full ${SOURCE_LABELS[item.source].color}`}>
              {SOURCE_LABELS[item.source].label}
            </span>
          </div>

          {/* Info */}
          <div className="p-4">
            <h3 className="text-sm font-medium text-slate-100 line-clamp-2 leading-snug mb-2 group-hover:text-blue-300 transition-colors">
              {item.title}
            </h3>
            <div className="flex items-center justify-between gap-2">
              <span className="text-green-400 font-bold text-lg">
                {item.price ?? "Price N/A"}
              </span>
              {item.location && (
                <span className="text-xs text-slate-500 truncate max-w-[120px]">📍 {item.location}</span>
              )}
            </div>
            {item.postedAt && (
              <p className="text-xs text-slate-600 mt-1">{item.postedAt}</p>
            )}
          </div>
        </a>
      ))}
    </div>
  );
}
