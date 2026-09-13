# Splicerr v1.15.4 — Drum stretching, preview and search reliability

## Audio rendering

- Replaced the default offline SoundTouch renderer with bundled Signalsmith Stretch (WASM), with a shorter analysis window for drum/percussion samples. This targets smeared/ghosted hats and damaged transients when changing loop tempo.
- Added Settings → Time stretching: Auto chooses from sample tags, Drums forces the percussive profile, Smooth uses the general profile, and Classic retains the previous SoundTouch engine. This setting applies to rendered bridge audio, transposed previews and processed WAV exports. Untransposed local preview still uses the browser playback-rate path.
- Compensate the engine's reported latency, preserve exact output frame counts and stereo channel alignment, and apply a shared gain only when rendering creates peaks above full scale.
- MP3 delay correction now trims only excess decoded duration beyond sample metadata, up to 12 ms; it no longer always removes the first 12 ms of a gapless-decoded kick.
- Versioned render cache/file keys prevent reuse of old engine results or the wrong profile. Invalid render parameters, oversized output and non-finite audio fail explicitly.
- The renderer runs offline in the existing cancellable worker. Its WASM and MIT license are included in the app; no audio is sent to an external service.

## Preview, search and stability (including the unpublished 1.15.3 fixes)

- Local previews remain audible when the bridge is connected but the DAW transport is paused/stopped. Playback controls, seeking and transpose follow the local preview until the DAW starts.
- Search supports mouse caret positioning, selection and double-click word selection. Autocomplete preserves the cursor and discards stale responses.
- Normalize query whitespace and restart pagination when filters change. New queries no longer discard results that were also present in the previous query, fixing the missing-results behavior exposed by adding a trailing space.
- Deduplicate simultaneous preview downloads and pitch renders; keep per-sample loading indicators correct across overlapping operations.
- Reject stale audio/bridge completions when selecting another sample or changing processing settings.
- Cancel obsolete waveform downloads, handle already-decompressed responses, validate waveform data and stop repeated requests after a failure.
- Serialize configuration writes, close the previous config file-handle leak, release drag-image blob URLs and report failed image decoding.
- Warn when ZIP exports skip failed samples and generate predictable unique names for duplicate filenames.

## Earlier improvements shipped today and retained

DAW grid synchronization, correct ½ / 1× / 2× speed direction, short-loop classification using sample category, atomic WAV saving, cancellation of obsolete renders and permanent macOS icon resources from v1.15.2 are included.

## Install and validation

macOS Apple Silicon DMG with AU/VST3 bridge plugins. Ad-hoc signed, not notarized. The bridge binary is unchanged from v1.15.2; reinstall it through Settings if upgrading from an older bridge.

Production compilation and package integrity verification only. No automated application tests, listening tests or DAW tests were run, as requested. The previously delivered preview/search fixes were confirmed working by the user; the new renderer's audible result still needs user evaluation. Direct Splice search comparison in the prior iteration was blocked by Cloudflare, so no claim is made about completeness of the remote search index.
