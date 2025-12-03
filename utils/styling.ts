export function cosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length) {
        throw new Error("Vectors must be of the same length");
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
    }

    if (normA === 0 || normB === 0) {
        return 0;
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Types for our garments
export interface Garment {
    _id: string;
    imageUrl: string | null;
    embedding: number[];
    metadata: {
        category: string;
        subCategory?: string;
        colors: string[];
        season: string[];
        formality?: number;
    };
}

export function calculateRuleScore(itemA: Garment, itemB: Garment): number {
    let score = 0;

    // 1. Seasonality Match (0.3 weight)
    // If they share at least one season, +1. If not, -1.
    const sharedSeasons = itemA.metadata.season.filter(s =>
        itemB.metadata.season.includes(s)
    );
    if (sharedSeasons.length > 0) {
        score += 0.3;
    } else {
        score -= 0.3;
    }

    // 2. Formality Match (0.3 weight)
    // If formality difference is small (< 0.3), +1. If large (> 0.6), -1.
    if (itemA.metadata.formality !== undefined && itemB.metadata.formality !== undefined) {
        const diff = Math.abs(itemA.metadata.formality - itemB.metadata.formality);
        if (diff < 0.3) {
            score += 0.3;
        } else if (diff > 0.6) {
            score -= 0.3;
        }
    }

    // 3. Color Logic (Simplified) (0.4 weight)
    // This is hard to do without a color wheel, but we can check for exact matches or neutral pairing.
    // For now, let's just say if they are NOT the exact same color (unless black/white), it's okay.
    // Or if one is black/white/grey, it goes with everything.
    const neutrals = ["Black", "White", "Grey", "Beige", "Denim"];
    const isNeutralA = itemA.metadata.colors.some(c => neutrals.includes(c));
    const isNeutralB = itemB.metadata.colors.some(c => neutrals.includes(c));

    if (isNeutralA || isNeutralB) {
        score += 0.4;
    } else {
        // If both are colored, check if they are the same (monochrome) or different.
        // This is a naive heuristic.
        score += 0.2;
    }

    return score;
}

export function getTotalScore(itemA: Garment, itemB: Garment): number {
    const vectorScore = cosineSimilarity(itemA.embedding, itemB.embedding);
    const ruleScore = calculateRuleScore(itemA, itemB);

    // Weighted sum: 60% Vector (Style), 40% Rules (Logic)
    // Vector score is usually -1 to 1. Rule score is approx -0.6 to 1.0.
    return (vectorScore * 0.6) + (ruleScore * 0.4);
}
