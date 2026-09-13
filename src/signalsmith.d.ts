declare module "*generated/signalsmith.mjs" {
    export type SignalsmithModule = {
        HEAP8: Int8Array
        _configure(channels: number, block: number, interval: number, split: boolean): void
        _presetDefault(channels: number, sampleRate: number): void
        _reset(): void
        _setBuffers(channels: number, frames: number): number
        _inputLatency(): number
        _outputLatency(): number
        _setTransposeSemitones(semitones: number, tonalityLimit: number): void
        _seek(inputFrames: number, rate: number): void
        _process(inputFrames: number, outputFrames: number): void
        _flush(outputFrames: number): void
    }
    export default function createSignalsmith(): Promise<SignalsmithModule>
}
