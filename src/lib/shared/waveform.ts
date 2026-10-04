import { fetch as tauriFetch } from "@tauri-apps/plugin-http"
import pako from "pako"

const MAX_POINTS = 512
const MAX_CACHED_PATHS = 128
const MAX_DOWNLOADS = 4
const cache = new Map<string, string>()
type Job = { controller: AbortController; promise: Promise<string>; users: number }
const pending = new Map<string, Job>()
let active = 0
const queue: (() => void)[] = []
const aborted = () => new DOMException("Waveform cancelled", "AbortError")

async function acquire(signal: AbortSignal) {
    if (signal.aborted) throw aborted()
    if (active < MAX_DOWNLOADS) { active++; return }
    await new Promise<void>((resolve, reject) => {
        const cancel = () => {
            const index = queue.indexOf(start)
            if (index >= 0) queue.splice(index, 1)
            reject(aborted())
        }
        const start = () => {
            signal.removeEventListener("abort", cancel)
            active++
            resolve()
        }
        queue.push(start)
        signal.addEventListener("abort", cancel, { once: true })
    })
}

function release() {
    active--
    queue.shift()?.()
}

export function waveformPath(values: unknown) {
    if (!Array.isArray(values) || values.length === 0 ||
        !values.every((value) => typeof value === "number" && Number.isFinite(value))) {
        throw new Error("Invalid waveform data")
    }
    // Keep peaks when reducing a large waveform to the resolution of a row.
    const length = Math.min(MAX_POINTS, values.length)
    const peaks = Array.from({ length }, (_, index) => {
        let peak = 0
        for (let i = Math.floor(index * values.length / length); i < Math.floor((index + 1) * values.length / length); i++) {
            peak = Math.max(peak, Math.min(1, Math.max(0, values[i])))
        }
        return peak
    })
    const path = ["M 0 100"]
    for (let i = 0; i < length; i++) path.push(`L ${(i * 1000 / length).toFixed(2)} ${(100 - peaks[i] * 100).toFixed(2)}`)
    for (let i = length - 1; i >= 0; i--) path.push(`L ${(i * 1000 / length).toFixed(2)} ${(100 + peaks[i] * 100).toFixed(2)}`)
    path.push("Z")
    return path.join(" ")
}

async function download(src: string, signal: AbortSignal) {
    await acquire(signal)
    try {
        if (signal.aborted) throw aborted()
        const response = await fetch(src, { signal }).catch((error) => {
            if (signal.aborted) throw error
            return tauriFetch(src, { signal })
        })
        if (!response.ok) throw new Error(`Waveform download failed (${response.status})`)
        const bytes = new Uint8Array(await response.arrayBuffer())
        if (signal.aborted) throw aborted()
        const text = bytes[0] === 0x1f && bytes[1] === 0x8b
            ? pako.inflate(bytes, { to: "string" }) : new TextDecoder().decode(bytes)
        const path = waveformPath(JSON.parse(text))
        cache.set(src, path)
        while (cache.size > MAX_CACHED_PATHS) cache.delete(cache.keys().next().value!)
        return path
    } finally {
        release()
    }
}

export function loadWaveformPath(src: string, signal: AbortSignal): Promise<string> {
    if (signal.aborted) return Promise.reject(aborted())
    const cached = cache.get(src)
    if (cached !== undefined) {
        cache.delete(src)
        cache.set(src, cached)
        return Promise.resolve(cached)
    }
    let job = pending.get(src)
    if (!job || job.controller.signal.aborted) {
        const controller = new AbortController()
        const current: Job = { controller, users: 0, promise: download(src, controller.signal) }
        current.promise = current.promise.finally(() => {
            if (pending.get(src) === current) pending.delete(src)
        })
        job = current
        pending.set(src, job)
    }
    const shared = job
    shared.users++
    let cancel: () => void
    return new Promise<string>((resolve, reject) => {
        cancel = () => reject(aborted())
        signal.addEventListener("abort", cancel, { once: true })
        shared.promise.then(resolve, reject)
    }).finally(() => {
        // Remove listeners even after a cache/download completion.
        signal.removeEventListener("abort", cancel)
        shared.users--
        if (shared.users === 0 && pending.get(src) === shared) shared.controller.abort()
    })
}
