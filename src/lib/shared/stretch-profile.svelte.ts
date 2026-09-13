import type { SampleAsset } from "$lib/splice/types"
import { config } from "./config.svelte"

export type StretchProfile = "drums" | "smooth" | "classic"
export const AUDIO_RENDER_VERSION = "spectral-v1"

export function stretchProfileFor(asset: SampleAsset): StretchProfile {
    if (config.stretch_mode !== "auto") return config.stretch_mode
    // Use musical tags, not pack/provider names or the absence of a key.
    const tags = asset.tags.map((tag) => tag.label.toLowerCase())
    return tags.some((tag) => /\b(drums?|percussion|hi[ -]?hats?|cymbals?|kicks?|snares?|claps?|shakers?|toms?|breakbeats?)\b/.test(tag))
        ? "drums" : "smooth"
}

export function renderProfileKey(asset: SampleAsset) {
    return `${AUDIO_RENDER_VERSION}-${stretchProfileFor(asset)}-${config.cut_mp3_delay ? "cut" : "raw"}`
}
