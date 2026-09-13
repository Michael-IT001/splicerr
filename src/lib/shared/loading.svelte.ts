import { untrack } from "svelte"

export const loading = $state({
    assets: false,
    waveformsCount: 0,
    samples: new Set<string>(),
    samplesCount: 0,
    beforeFirstLoad: true,
    fetchError: null as Error | null,
    setCursor: (wait: boolean) => {
        if (wait) {
            document.body.classList.add("waiting")
        } else {
            document.body.classList.remove("waiting")
        }
    },
})

// Downloads, preview renders and drag preparation can overlap for the same UUID.
// A Set alone lets the first completed operation incorrectly clear the spinner.
const sampleOperations = new Map<string, number>()
export function beginSampleOperation(uuid: string) {
    sampleOperations.set(uuid, (sampleOperations.get(uuid) ?? 0) + 1)
    loading.samples.add(uuid)
    untrack(() => { loading.samplesCount++ })
}
export function endSampleOperation(uuid: string) {
    const count = sampleOperations.get(uuid) ?? 0
    if (!count) return
    if (count === 1) {
        sampleOperations.delete(uuid)
        loading.samples.delete(uuid)
    } else {
        sampleOperations.set(uuid, count - 1)
    }
    untrack(() => { loading.samplesCount = Math.max(0, loading.samplesCount - 1) })
}
