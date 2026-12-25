// Treat typed punctuation as text, never as MongoDB regex operators.
export function literalSearchPattern(query: string): RegExp {
    return new RegExp(query.replace(/[.*+?^$(){}|[\]\\]/g, "\\$&"), "i");
}
