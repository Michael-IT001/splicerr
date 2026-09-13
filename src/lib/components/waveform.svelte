<script lang="ts">
    import { untrack } from "svelte"
    import { loading } from "$lib/shared/loading.svelte"
    import { uid } from "$lib/shared/uid"
    import { fetch as tauriFetch } from "@tauri-apps/plugin-http"
    import pako from "pako"
    import { inview } from "svelte-inview"
    import { cn } from "$lib/utils"

    const key = `progress-gradient-${uid()}`

    let ref = null! as HTMLButtonElement

    let {
        src,
        progress = 0,
        class: className,
        onseek,
    }: {
        src: string
        progress?: number
        class?: string
        onseek: (progress: number) => void
    } = $props()

    let waveform = $state<number[]>(new Array(800).fill(0))

    let loadedSrc = $state("")

    let failedSrc = $state("")
    let isInView = $state(true)
    const loaded = $derived(loadedSrc === src)

    $effect(() => {
        const requestedSrc = src
        if (!isInView || !requestedSrc || loadedSrc === requestedSrc || failedSrc === requestedSrc) return
        const controller = new AbortController()
        untrack(() => { void fetchWaveform(requestedSrc, controller.signal) })
        return () => controller.abort()
    })

    async function fetchWaveform(requestedSrc: string, signal: AbortSignal) {
        loading.waveformsCount++
        try {
            const response = await fetch(requestedSrc, { signal }).catch((error) => {
                if (signal.aborted) throw error
                return tauriFetch(requestedSrc, { signal })
            })
            if (!response.ok) throw new Error(`Waveform download failed (${response.status})`)
            const bytes = new Uint8Array(await response.arrayBuffer())
            // Browsers transparently decompress Content-Encoding. Inspect bytes,
            // not the header, to avoid attempting to inflate already-decoded JSON.
            const text = bytes[0] === 0x1f && bytes[1] === 0x8b
                ? pako.inflate(bytes, { to: "string" }) : new TextDecoder().decode(bytes)
            const data: unknown = JSON.parse(text)
            if (!Array.isArray(data) || !data.every((value) => typeof value === "number" && Number.isFinite(value))) {
                throw new Error("Invalid waveform data")
            }
            if (signal.aborted || requestedSrc !== src) return
            waveform = data.map((value) => Math.min(1, Math.max(0, value)))
            loadedSrc = requestedSrc
        } catch (error) {
            if (!signal.aborted && requestedSrc === src) {
                failedSrc = requestedSrc
                console.warn("Unable to load waveform", error)
            }
        } finally {
            loading.waveformsCount = Math.max(0, loading.waveformsCount - 1)
        }
    }

    function generateWaveformPath(data: number[]) {
        const pathData = []
        const width = 1000 // Total width of the SVG
        const height = 200 // Total height of the SVG
        const midHeight = height / 2
        const step = width / data.length // Horizontal step size for each data point

        // Top half of the waveform
        pathData.push(`M 0 ${midHeight}`)
        data.forEach((value, index) => {
            const x = index * step
            const y = midHeight - value * midHeight // Flip vertically
            pathData.push(`L ${x} ${y}`)
        })

        // Bottom half (mirrored) of the waveform
        for (let i = data.length - 1; i >= 0; i--) {
            const x = i * step
            const y = midHeight + data[i] * midHeight
            pathData.push(`L ${x} ${y}`)
        }

        pathData.push("Z") // Close the path
        return pathData.join(" ")
    }

    const waveformPath = $derived(generateWaveformPath(waveform))
</script>

<button
    class={cn(
        "waveform-surface overflow-hidden rounded-xl focus:outline-none cursor-grab",
        className
    )}
    use:inview
    tabindex={-1}
    oninview_change={(event) => (isInView = event.detail.inView)}
    onclick={(event) => {
        const rect = ref.getBoundingClientRect()
        progress = (event.clientX - rect.left) / rect.width
        onseek(progress)
    }}
    bind:this={ref}
    aria-label="Waveform"
>
    {#if waveform}
        <svg
            class={cn(
                "size-full opacity-95",
                isInView && "",
                !loaded && "scale-y-0"
            )}
            viewBox={`0 0 1000 200`}
            preserveAspectRatio="none"
        >
            <defs>
                <linearGradient id={key} x1="0" y1="0" x2="1" y2="0">
                    <stop
                        offset={`${progress * 100 || 0}%`}
                        stop-color="hsl(var(--primary))"
                    />
                    <stop
                        offset={`${progress * 100 || 0}%`}
                        stop-color="hsl(var(--muted-foreground))"
                    />
                </linearGradient>
            </defs>
            <path d={waveformPath} fill={`url(#${key})`} />
        </svg>
    {/if}
</button>
