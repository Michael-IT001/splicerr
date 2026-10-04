import { createHash } from "node:crypto"
import { readFile, mkdir, writeFile } from "node:fs/promises"

// The official 1.3.2 Web Audio package contains an Emscripten factory followed
// by its AudioWorklet wrapper. Expose the unchanged factory for our offline worker.
// Pin the digest so upstream changes cannot silently break this adapter.
const source = await readFile(new URL("../node_modules/signalsmith-stretch/SignalsmithStretch.mjs", import.meta.url), "utf8")
const digest = createHash("sha256").update(source).digest("hex")
if (digest !== "97530b11d5bc01015af4cde40d6aa55ff10c40aa1294ca4c8c5762027d517a46") {
    throw new Error("Signalsmith package changed; review the offline adapter before building")
}
const boundary = source.indexOf("function registerWorkletProcessor(")
if (boundary < 0) throw new Error("Signalsmith factory boundary missing")
const output = new URL("../src/lib/shared/generated/", import.meta.url)
await mkdir(output, { recursive: true })
await writeFile(new URL("signalsmith.mjs", output),
    "// @ts-nocheck -- pinned third-party Emscripten output\n" +
    "// Generated from signalsmith-stretch 1.3.2. MIT: static/licenses/signalsmith-stretch.txt\n" +
    source.slice(0, boundary) + "\nexport default SignalsmithStretch;\n")
await writeFile(new URL("signalsmith.d.mts", output),
    'import type { SignalsmithModule } from "../../../signalsmith"\n' +
    'export type { SignalsmithModule } from "../../../signalsmith"\n' +
    'export default function createSignalsmith(): Promise<SignalsmithModule>\n')
