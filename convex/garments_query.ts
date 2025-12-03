import { query } from "./_generated/server";

export const get = query({
    args: {},
    handler: async (ctx) => {
        const garments = await ctx.db.query("garments").collect();
        return await Promise.all(
            garments.map(async (garment) => ({
                ...garment,
                imageUrl: await ctx.storage.getUrl(garment.storageId),
            }))
        );
    },
});

export const getUserProfile = query({
    args: {},
    handler: async (ctx) => {
        const profile = await ctx.db.query("user_profile").first();
        if (!profile) return null;
        return {
            ...profile,
            imageUrl: await ctx.storage.getUrl(profile.baseImage as any), // Cast if needed, or ensure type matches
        };
    },
});
