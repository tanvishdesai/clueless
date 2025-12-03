"use client";

import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { useState } from "react";

export default function WardrobeView() {
  const garments = useQuery(api.garments_query.get);
  const [filter, setFilter] = useState("All");

  if (!garments) {
    return <div>Loading wardrobe...</div>;
  }

  const filteredGarments = garments.filter((g) => {
    if (filter === "All") return true;
    return g.metadata.category === filter;
  });

  const categories = ["All", "Top", "Bottom", "Shoes", "Outerwear", "Accessory"];

  return (
    <div className="p-4">
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              filter === cat
                ? "bg-black text-white dark:bg-white dark:text-black"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-zinc-800 dark:text-zinc-400"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredGarments.map((garment) => (
          <div key={garment._id} className="group relative aspect-[3/4] bg-gray-100 dark:bg-zinc-900 rounded-xl overflow-hidden">
            {/* Placeholder for image - in real app use garment.imageUrl */}
            <div className="absolute inset-0 flex items-center justify-center text-gray-400">
               {/* If imageUrl is a local path, we might need a way to serve it or just show a placeholder */}
               {garment.imageUrl && garment.imageUrl.startsWith("http") ? (
                 <img src={garment.imageUrl} alt={garment.metadata.category} className="object-cover w-full h-full" />
               ) : (
                 <span className="text-xs p-2 break-all">{garment.metadata.subCategory || garment.metadata.category}</span>
               )}
            </div>
            
            <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/60 to-transparent text-white opacity-0 group-hover:opacity-100 transition-opacity">
              <p className="text-sm font-semibold">{garment.metadata.category}</p>
              <p className="text-xs opacity-80">{garment.metadata.season.join(", ")}</p>
            </div>
          </div>
        ))}
      </div>
      
      {filteredGarments.length === 0 && (
        <div className="text-center py-20 text-gray-500">
          No items found in this category.
        </div>
      )}
    </div>
  );
}
