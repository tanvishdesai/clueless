import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  items: defineTable({
    filename: v.string(),
    category: v.string(),
    embedding: v.array(v.float64()),
    path: v.string(),
    season: v.string(),
    colors: v.optional(v.array(v.string())),
  }),
});
