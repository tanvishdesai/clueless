"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

export default function OutfitGenerator() {
  const [outfit, setOutfit] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(false);

  const generateOutfit = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/generate_outfit", {
        method: "POST",
      });
      const data = await res.json();
      setOutfit(data.outfit);
    } catch (error) {
      console.error("Error generating outfit:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-8 bg-gray-50">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Outfit Generator</h1>
        <Link href="/" className="text-pink-600 hover:underline">
          Back to Wardrobe
        </Link>
      </div>
      
      <div className="flex flex-col items-center">
        <button
          onClick={generateOutfit}
          disabled={loading}
          className="bg-pink-500 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-pink-600 disabled:opacity-50 shadow-lg transition-transform transform hover:scale-105"
        >
          {loading ? "Styling..." : "✨ Generate My Look ✨"}
        </button>

        {outfit && outfit.length > 0 ? (
          <div className="mt-12 w-full max-w-4xl">
            <h2 className="text-2xl font-semibold mb-6 text-center">Your Look</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {outfit.map((item: any) => (
                <div key={item.filename} className="bg-white p-4 rounded-lg shadow-md">
                   <div className="relative aspect-[3/4] mb-2">
                    <Image
                        src={`http://localhost:8000/images/${item.filename}`}
                        alt={item.category}
                        fill
                        className="object-cover rounded"
                    />
                   </div>
                   <p className="text-center font-medium capitalize">{item.category}</p>
                </div>
              ))}
            </div>
          </div>
        ) : outfit && (
            <div className="mt-8 text-gray-500">No outfit generated yet.</div>
        )}
      </div>
    </div>
  );
}
