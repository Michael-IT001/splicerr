# Splicerr v1.15.3 - Preview with stopped DAW and search fixes

- A connected but stopped/paused DAW no longer mutes or repeatedly stops local sample previews. Play buttons, keyboard navigation, waveform seeking, progress and transpose use local preview until the DAW starts again, while BPM synchronization remains available.
- Search text supports normal mouse caret positioning, dragging and double-click word selection. Autocomplete no longer forces the caret to the end and ignores stale responses.
- Search requests normalize surrounding/repeated whitespace without rewriting the input. New query results no longer discard samples shared with the previous query; pagination deduplicates incoming UUIDs and restarts at page one when filters/query change.
- Stale search failures cannot overwrite newer results, and GraphQL requests no longer mutate the shared query template.
- Late preview downloads cannot overwrite the audio source of a subsequently selected sample.

Validation: production compilation and package integrity checks. Direct live comparison of Splice searches was blocked by a Cloudflare challenge (HTTP 403); no claim is made about the remote search index's total matching records. No automated test suite or DAW audio test was run.
