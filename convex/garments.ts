import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const generateUploadUrl = mutation(async (ctx) => {
    return await ctx.storage.generateUploadUrl();
});

export const insert = mutation({
    args: {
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
    },
    handler: async (ctx, args) => {
        await ctx.db.insert("garments", args);
    },
});

export const upsertUserProfile = mutation({
    args: {
        baseImage: v.string(),
    },
    handler: async (ctx, args) => {
        const existing = await ctx.db.query("user_profile").first();
        if (existing) {
            await ctx.db.patch(existing._id, { baseImage: args.baseImage });
        } else {
            await ctx.db.insert("user_profile", { baseImage: args.baseImage });
        }
    },
});
