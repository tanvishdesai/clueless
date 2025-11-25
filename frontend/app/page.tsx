"use client";
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import Image from "next/image";
import Link from "next/link";

export default function Home() {
  const items = useQuery(api.items.listItems);

  return (
    <div className="min-h-screen p-8 bg-gray-50">
      <header className="mb-8 flex justify-between items-center">
        <div>
            <h1 className="text-4xl font-bold text-gray-900">Cher's Closet</h1>
            <p className="text-gray-600">Your AI-powered wardrobe organizer</p>
        </div>
        <Link href="/outfit" className="bg-pink-100 text-pink-600 px-4 py-2 rounded-lg font-medium hover:bg-pink-200">
            Style Me
        </Link>
      </header>

      <main>
        {items === undefined ? (
          <div className="text-center py-10">Loading wardrobe...</div>
        ) : items.length === 0 ? (
          <div className="text-center py-10">
            No items found. Run the preprocessing script to add items.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {items.map((item) => (
              <div
                key={item._id}
                className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="relative aspect-[3/4]">
                  <Image
                    src={`http://localhost:8000/images/${item.filename}`}
                    alt={item.category}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                </div>
                <div className="p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-900 capitalize">
                      {item.category}
                    </span>
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                      {item.season}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
