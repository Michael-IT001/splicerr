import type { SampleAsset } from "$lib/splice/types"
import { toast } from "./toasts.svelte"
import { config } from "$lib/shared/config.svelte"
import {
    dataStore,
    freeDescrambledSample,
    getPlaybackSampleURL,
    prefetchSamplePreview,
} from "$lib/shared/store.svelte"

let prevVolume = 0.8
let playbackGeneration = 0

export const globalAudio = $state({
    ref: null! as HTMLAudioElement,
    currentAsset: null as SampleAsset | null, // TODO: selected asset & audio player asset need to be thought through again
    paused: true,
    currentTime: 0,
    duration: 0,
    loading: false,
    volume: 0.8,
    progress() {
        return this.currentTime / this.duration
    },
    togglePlay() {
        this.paused = !this.paused
    },
    toggleMute() {
        if (this.volume > 0) {
            prevVolume = this.volume
            this.volume = 0
        } else {
            this.volume = prevVolume
        }
    },
    async selectSampleAsset(sampleAsset: SampleAsset, _play: boolean = true) {
        if (this.currentAsset?.uuid != sampleAsset.uuid) {
            playbackGeneration++
            this.ref?.pause()
            this.paused = true
            this.currentTime = 0

            if (this.currentAsset) {
                if (
                    !dataStore.sampleAssets.some(
                        (other) => this.currentAsset?.uuid == other.uuid
                    )
                ) {
                    freeDescrambledSample(this.currentAsset.uuid)
                }
            }

            this.currentAsset = sampleAsset
        }
    },
    async playSampleAsset(sampleAsset: SampleAsset, from: number = 0) {
        const generation = ++playbackGeneration
        this.ref.src = ""
        this.currentTime = 0

        if (this.currentAsset) {
            if (
                !dataStore.sampleAssets.some(
                    (other) => this.currentAsset?.uuid == other.uuid
                )
            ) {
                freeDescrambledSample(this.currentAsset.uuid)
            }
        }

        this.currentAsset = sampleAsset
        try {
            const src = await getPlaybackSampleURL(sampleAsset)
            if (generation !== playbackGeneration || this.currentAsset?.uuid !== sampleAsset.uuid) return
            this.ref.src = src
            this.ref.currentTime = Math.max(0, from)
            this.ref.loop = sampleAsset.asset_category_slug === "loop" && config.repeat_audio
            await this.ref.play()
            const index = dataStore.sampleAssets.findIndex((s) => s.uuid === sampleAsset.uuid)
            if (index >= 0 && dataStore.sampleAssets[index + 1]) {
                prefetchSamplePreview(dataStore.sampleAssets[index + 1])
            }
        } catch (error) {
            if (generation !== playbackGeneration) return
            this.loading = false
            this.paused = true
            toast({ title: "Unable to play sample", description: String(error), variant: "error" })
        }
    },
    // Reload the currently playing sample (e.g. after transpose settings change),
    // preserving playback position and play/pause state.
    async reloadCurrent() {
        const asset = this.currentAsset
        if (!asset) return
        const generation = ++playbackGeneration
        const wasPaused = this.paused
        const from = this.ref.currentTime || 0
        try {
            const src = await getPlaybackSampleURL(asset)
            if (generation !== playbackGeneration || this.currentAsset?.uuid !== asset.uuid) return
            this.ref.src = src
            this.ref.currentTime = from
            this.ref.loop = asset.asset_category_slug === "loop" && config.repeat_audio
            if (!wasPaused) await this.ref.play()
        } catch (error) {
            if (generation !== playbackGeneration) return
            this.loading = false
            toast({ title: "Unable to update preview", description: String(error), variant: "error" })
        }
    },
})
