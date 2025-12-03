import Image from "next/image";

import WardrobeView from "@/components/WardrobeView";
import OutfitBuilder from "@/components/OutfitBuilder";

export default function Home() {
  return (
    <div className="min-h-screen bg-white dark:bg-black text-black dark:text-white">
      <header className="p-6 border-b border-gray-100 dark:border-zinc-900 sticky top-0 bg-white/80 dark:bg-black/80 backdrop-blur-md z-10">
        <h1 className="text-2xl font-bold tracking-tight">Clueless</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Digital Wardrobe Manager</p>
      </header>
      
      <main className="max-w-7xl mx-auto pb-20">
        <OutfitBuilder />
        <WardrobeView />
      </main>
    </div>
  );
}
