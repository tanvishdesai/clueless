"use client";

import { useQuery, useAction } from "convex/react";
import { api } from "../convex/_generated/api";
import { useState, useMemo } from "react";
import { Garment, getTotalScore } from "../utils/styling";

export default function OutfitBuilder() {
  const garments = useQuery(api.garments_query.get) as Garment[] | undefined;
  const userProfile = useQuery(api.garments_query.getUserProfile);
  const generateTryOn = useAction(api.actions.generateTryOn);
  
  const [top, setTop] = useState<Garment | null>(null);
  const [bottom, setBottom] = useState<Garment | null>(null);
  const [shoes, setShoes] = useState<Garment | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [tryOnResult, setTryOnResult] = useState<string | null>(null);

  const outfitScore = useMemo(() => {
    let score = 0;
    let pairs = 0;

    if (top && bottom) {
      score += getTotalScore(top, bottom);
      pairs++;
    }
    if (bottom && shoes) {
      score += getTotalScore(bottom, shoes);
      pairs++;
    }
    if (top && shoes) {
      score += getTotalScore(top, shoes);
      pairs++;
    }

    return pairs > 0 ? score / pairs : 0;
  }, [top, bottom, shoes]);

  const isMismatch = outfitScore < -0.2;

  const handleTryOn = async () => {
    if (!userProfile?.imageUrl) {
        alert("User profile image not found. Please run the upload script.");
        return;
    }
    if (!top && !bottom) return;

    setIsGenerating(true);
    setTryOnResult(null);

    try {
        // For now, let's just try on the TOP or BOTTOM (single item limitation of our simple action)
        // Or we can chain them? Let's just pick the first available item for the demo.
        const targetItem = top || bottom;
        if (!targetItem || !targetItem.imageUrl) return;

        const result = await generateTryOn({
            userImage: userProfile.imageUrl,
            garmentImage: targetItem.imageUrl,
            category: targetItem.metadata.category,
        });
        setTryOnResult(result);
    } catch (e) {
        console.error(e);
        alert("Failed to generate try-on. See console.");
    } finally {
        setIsGenerating(false);
    }
  };

  if (!garments) return <div>Loading...</div>;

  const tops = garments.filter(g => g.metadata.category === "Top");
  const bottoms = garments.filter(g => g.metadata.category === "Bottom");
  const shoeList = garments.filter(g => g.metadata.category === "Shoes");

  return (
    <div className="p-4 border-t border-gray-200 dark:border-zinc-800 mt-8">
      <h2 className="text-xl font-bold mb-4">Outfit Builder</h2>
      
      <div className={`flex flex-col md:flex-row gap-4 p-6 rounded-xl transition-colors ${
        isMismatch ? "bg-red-50 border-2 border-red-500" : "bg-gray-50 dark:bg-zinc-900"
      }`}>
        {/* Top Slot */}
        <div className="flex-1">
          <label className="block text-sm font-medium mb-2">Top</label>
          <select 
            className="w-full p-2 rounded border dark:bg-zinc-800 dark:border-zinc-700"
            onChange={(e) => setTop(garments.find(g => g._id === e.target.value) || null)}
          >
            <option value="">Select Top</option>
            {tops.map(g => (
              <option key={g._id} value={g._id}>{g.metadata.subCategory || "Top"} - {g.metadata.colors.join(", ")}</option>
            ))}
          </select>
          {top && (
             <div className="mt-2 aspect-[3/4] bg-gray-200 rounded overflow-hidden">
                <div className="w-full h-full flex items-center justify-center text-xs text-gray-500">
                  {top.imageUrl ? (
                    <img src={top.imageUrl} alt="Top" className="object-cover w-full h-full" />
                  ) : (
                    "No Image"
                  )}
                </div>
             </div>
          )}
        </div>

        {/* Bottom Slot */}
        <div className="flex-1">
          <label className="block text-sm font-medium mb-2">Bottom</label>
          <select 
            className="w-full p-2 rounded border dark:bg-zinc-800 dark:border-zinc-700"
            onChange={(e) => setBottom(garments.find(g => g._id === e.target.value) || null)}
          >
            <option value="">Select Bottom</option>
            {bottoms.map(g => (
              <option key={g._id} value={g._id}>{g.metadata.subCategory || "Bottom"} - {g.metadata.colors.join(", ")}</option>
            ))}
          </select>
          {bottom && (
             <div className="mt-2 aspect-[3/4] bg-gray-200 rounded overflow-hidden">
                <div className="w-full h-full flex items-center justify-center text-xs text-gray-500">
                  {bottom.imageUrl ? (
                    <img src={bottom.imageUrl} alt="Bottom" className="object-cover w-full h-full" />
                  ) : (
                    "No Image"
                  )}
                </div>
             </div>
          )}
        </div>

        {/* Shoes Slot */}
        <div className="flex-1">
          <label className="block text-sm font-medium mb-2">Shoes</label>
          <select 
            className="w-full p-2 rounded border dark:bg-zinc-800 dark:border-zinc-700"
            onChange={(e) => setShoes(garments.find(g => g._id === e.target.value) || null)}
          >
            <option value="">Select Shoes</option>
            {shoeList.map(g => (
              <option key={g._id} value={g._id}>{g.metadata.subCategory || "Shoes"} - {g.metadata.colors.join(", ")}</option>
            ))}
          </select>
          {shoes && (
             <div className="mt-2 aspect-[3/4] bg-gray-200 rounded overflow-hidden">
                <div className="w-full h-full flex items-center justify-center text-xs text-gray-500">
                  {shoes.imageUrl ? (
                    <img src={shoes.imageUrl} alt="Shoes" className="object-cover w-full h-full" />
                  ) : (
                    "No Image"
                  )}
                </div>
             </div>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div>
          <span className="text-sm font-medium text-gray-500">Compatibility Score:</span>
          <span className={`ml-2 text-lg font-bold ${
            isMismatch ? "text-red-500" : "text-green-500"
          }`}>
            {(outfitScore * 100).toFixed(0)}%
          </span>
        </div>
        
        <div className="flex gap-4">
            {isMismatch && (
            <div className="text-red-500 text-sm font-medium animate-pulse flex items-center">
                ⚠️ Outfit Mismatch!
            </div>
            )}
            
            <button
                onClick={handleTryOn}
                className="bg-black text-white dark:bg-white dark:text-black px-4 py-2 rounded-full text-sm font-medium hover:opacity-80 transition-opacity disabled:opacity-50 flex items-center gap-2"
                disabled={(!top && !bottom) || isGenerating}
            >
                {isGenerating ? "Generating..." : "Virtual Try-On ✨"}
            </button>
        </div>
      </div>

      {/* Try-On Result Modal/Overlay */}
      {tryOnResult && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-zinc-900 p-4 rounded-xl max-w-lg w-full max-h-[90vh] overflow-auto relative">
                <button 
                    onClick={() => setTryOnResult(null)}
                    className="absolute top-2 right-2 p-2 bg-gray-100 rounded-full hover:bg-gray-200 dark:bg-zinc-800"
                >
                    ✕
                </button>
                <h3 className="text-lg font-bold mb-4">Try-On Result</h3>
                {/* Check if result is a URL or text */}
                {tryOnResult.startsWith("http") ? (
                    <img src={tryOnResult} alt="Try-On" className="w-full rounded-lg" />
                ) : (
                    <div className="whitespace-pre-wrap text-sm bg-gray-100 dark:bg-zinc-800 p-4 rounded">
                        {tryOnResult}
                    </div>
                )}
            </div>
        </div>
      )}
    </div>
  );
}
