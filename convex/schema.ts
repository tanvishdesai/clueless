import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    garments: defineTable({
        storageId: v.id("_storage"),
        embedding: v.array(v.float64()),
        metadata: v.object({
            category: v.string(),
            subCategory: v.optional(v.string()),
            colors: v.array(v.string()),
            season: v.array(v.string()),
            formality: v.optional(v.number()),
        }),
        blockedPairs: v.optional(v.array(v.id("garments"))),
    }).vectorIndex("by_embedding", {
        vectorField: "embedding",
        dimensions: 512, // Standard CLIP dimension, verify with specific model
    }),
    user_profile: defineTable({
        baseImage: v.string(),
    }),
});
