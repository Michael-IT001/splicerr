import type { SampleAsset } from "$lib/splice/types"

export type TempoMultiplier = 0.5 | 1 | 2

// Keep each sample's speed while browsing, without changing its metadata.
const multipliers = $state<Record<string, TempoMultiplier>>({})

export function tempoMultiplierFor(asset: SampleAsset | null): TempoMultiplier {
    return asset ? multipliers[asset.uuid] ?? 1 : 1
}

export function setTempoMultiplier(asset: SampleAsset, multiplier: TempoMultiplier) {
    multipliers[asset.uuid] = multiplier
}

export function effectiveSampleBpm(asset: SampleAsset | null) {
    // hostBpm / effectiveBpm = hostBpm / sourceBpm * playbackSpeed.
    return asset?.bpm ? asset.bpm / tempoMultiplierFor(asset) : 0
}

export function isOneShotSample(asset: SampleAsset | null) {
    if (!asset) return false
    if (asset.asset_category_slug === "loop") return false
    if (asset.asset_category_slug === "oneshot") return true
    return asset.duration <= 3000
}
