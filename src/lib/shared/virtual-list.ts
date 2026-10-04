// Rows have a fixed 72px surface and a 4px gap, including at narrow widths.
export const SAMPLE_ROW_HEIGHT = 76
const OVERSCAN = 6

export function visibleRange(length: number, scrollTop: number, viewportHeight: number) {
    const visibleCount = Math.max(1, Math.ceil(viewportHeight / SAMPLE_ROW_HEIGHT))
    const first = Math.min(Math.max(0, length - visibleCount), Math.floor(Math.max(0, scrollTop) / SAMPLE_ROW_HEIGHT))
    const start = Math.max(0, first - OVERSCAN)
    const end = Math.min(length, first + visibleCount + OVERSCAN + 1)
    return { start, end, top: start * SAMPLE_ROW_HEIGHT, bottom: (length - end) * SAMPLE_ROW_HEIGHT }
}
