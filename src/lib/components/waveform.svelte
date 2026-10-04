<script lang="ts">
    import { untrack } from "svelte"
    import { loading } from "$lib/shared/loading.svelte"
    import { uid } from "$lib/shared/uid"
    import { loadWaveformPath } from "$lib/shared/waveform"
    import { inview } from "svelte-inview"
    import { cn } from "$lib/utils"

    const key = `progress-gradient-${uid()}`
    let ref = null! as HTMLButtonElement
    let { src, progress = 0, class: className, onseek }: {
        src: string
        progress?: number
        class?: string
        onseek: (progress: number) => void
    } = $props()

    let path = $state("")
    let loadedSrc = $state("")
    let failedSrc = $state("")
    let isInView = $state(typeof IntersectionObserver === "undefined")
    const loaded = $derived(loadedSrc === src)
    const offset = $derived(Math.min(1, Math.max(0, progress || 0)) * 100)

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
            const nextPath = await loadWaveformPath(requestedSrc, signal)
            if (signal.aborted || requestedSrc !== src) return
            path = nextPath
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
</script>

<button
    class={cn("waveform-surface overflow-hidden rounded-xl focus:outline-none cursor-grab", className)}
    use:inview
    tabindex={-1}
    oninview_change={(event) => (isInView = event.detail.inView)}
    onclick={(event) => {
        const rect = ref.getBoundingClientRect()
        if (rect.width > 0) onseek(Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)))
    }}
    bind:this={ref}
    aria-label="Waveform"
>
    {#if loaded && path}
        <svg class="size-full opacity-95" viewBox="0 0 1000 200" preserveAspectRatio="none">
            <defs>
                <linearGradient id={key} x1="0" y1="0" x2="1" y2="0">
                    <stop offset={`${offset}%`} stop-color="hsl(var(--primary))" />
                    <stop offset={`${offset}%`} stop-color="hsl(var(--muted-foreground))" />
                </linearGradient>
            </defs>
            <path d={path} fill={`url(#${key})`} />
        </svg>
    {/if}
</button>
