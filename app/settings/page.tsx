"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export default function SettingsPage() {
  // In a real app, we'd fetch the current user profile
  // const userProfile = useQuery(api.users.get);
  const [imageUrl, setImageUrl] = useState("");
  
  const handleSave = () => {
    // Save to Convex
    // mutation(api.users.update, { baseImage: imageUrl });
    alert("Settings saved! (Mock)");
  };

  return (
    <div className="min-h-screen bg-white dark:bg-black text-black dark:text-white p-8">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>
      
      <div className="max-w-md">
        <label className="block text-sm font-medium mb-2">Virtual Try-On Base Image</label>
        <p className="text-xs text-gray-500 mb-4">
          Upload a full-body photo of yourself to use for virtual try-ons.
        </p>
        
        <div className="flex gap-4 mb-4">
          <input 
            type="text" 
            placeholder="Image URL..." 
            className="flex-1 p-2 border rounded dark:bg-zinc-800 dark:border-zinc-700"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
        </div>
        
        {imageUrl && (
          <div className="mb-4 aspect-[3/4] bg-gray-100 rounded overflow-hidden relative">
            <img src={imageUrl} alt="Base User" className="object-cover w-full h-full" />
          </div>
        )}
        
        <button 
          onClick={handleSave}
          className="w-full bg-black text-white dark:bg-white dark:text-black py-2 rounded font-medium hover:opacity-80"
        >
          Save Profile
        </button>
      </div>
    </div>
  );
}
