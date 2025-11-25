import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const addItem = mutation({
    args: {
        filename: v.string(),
        category: v.string(),
        embedding: v.array(v.float64()),
        path: v.string(),
        season: v.string(),
        colors: v.optional(v.array(v.string())),
    },
    handler: async (ctx, args) => {
        const existing = await ctx.db
            .query("items")
            .filter((q) => q.eq(q.field("filename"), args.filename))
            .first();

        if (existing) {
            return existing._id;
        }

        return await ctx.db.insert("items", args);
    },
});

export const listItems = query({
    args: {},
    handler: async (ctx) => {
        return await ctx.db.query("items").collect();
    },
});
