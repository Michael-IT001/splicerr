# Splicerr v1.15.2 - DAW grid sync, playback speed and macOS icon

- Loops follow the DAW project grid when switching samples, seeking, restarting transport or wrapping the host loop.
- Short loops use Splice's loop/oneshot category instead of being mistaken for one-shots solely because they are under three seconds.
- Added per-sample ½ / 1× / 2× speed controls. ½ slows playback and 2× speeds it up, both in local preview and DAW sync. DAW WAV drag/export uses the same setting.
- Improved stretch rendering with source-rate configuration, full overlap search, source-time MP3 delay removal and metadata-length trimming. Old rendered WAVs are not reused.
- Aborted bridge renders stop immediately without discarding unrelated queued exports. Disconnected bridge polling no longer cancels exports.
- Rendering and saving can progress with the app window hidden. WAV files are published atomically after writing completes, with partial writes handled explicitly.
- Permanently bundled the supplied macOS icon.icns and Assets.car in Contents/Resources.

## Updating

Close the DAW, install/open the new Splicerr app and choose **Settings → Reinstall Bridge**, then reopen the DAW. Both the app and the bridge need updating for grid sync.

## Download and validation

This release provides a macOS Apple Silicon DMG with AU and VST3 bridge plugins. The app is locally ad-hoc signed, not notarized.

Release compilation and package integrity checks were performed. Automated application tests and DAW listening tests were not run for this release at the user's request; the preceding grid-sync fix was reported working by the user.
