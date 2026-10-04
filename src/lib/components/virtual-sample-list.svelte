<script lang="ts" generics="T extends { uuid: string }">
    import type { Snippet } from "svelte"
    import { SAMPLE_ROW_HEIGHT, visibleRange } from "$lib/shared/virtual-list"

    let { samples, viewport, row }: {
        samples: T[]
        viewport: HTMLElement | null
        row: Snippet<[T, number]>
    } = $props()

    let scrollTop = $state(0)
    let viewportHeight = $state(600)
    const range = $derived(visibleRange(samples.length, scrollTop, viewportHeight))

    $effect(() => {
        const node = viewport
        if (!node) return
        const update = () => {
            scrollTop = node.scrollTop
            viewportHeight = node.clientHeight
        }
        node.addEventListener("scroll", update, { passive: true })
        const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update)
        observer?.observe(node)
        window.addEventListener("resize", update)
        update()
        return () => {
            node.removeEventListener("scroll", update)
            observer?.disconnect()
            window.removeEventListener("resize", update)
        }
    })
</script>

<div style:padding-top={`${range.top}px`} style:padding-bottom={`${range.bottom}px`} style:overflow-anchor="none">
    {#each samples.slice(range.start, range.end) as sample, index (sample.uuid)}
        <div style:height={`${SAMPLE_ROW_HEIGHT}px`} class="pb-1">
            {@render row(sample, range.start + index)}
        </div>
    {/each}
</div>
