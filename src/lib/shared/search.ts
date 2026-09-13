// Treat cosmetic whitespace consistently in requests and request identities.
// Keep the user's input untouched so caret position and editing remain native.
export function normalizeSearchQuery(value: string) {
    return value.trim().replace(/\s+/g, " ")
}
