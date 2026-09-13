# Splicerr Bridge

JUCE DAW bridge plugin for Splicerr.

The plugin reads the host playhead and sends UDP JSON packets to the Splicerr
app on `127.0.0.1:37651`. Splicerr listens automatically while the app is open
and uses those packets to sync preview play/stop, playback BPM, and grid position.

For DAW audio output, Splicerr renders the currently selected sample as a WAV
file and sends the file path to the plugin on the dynamic control port reported
in each sync packet. The plugin loads that WAV and renders it directly in the
DAW audio callback, locked to the host PPQ position. Loops follow the current
project PPQ phase over their musical length, including sample switches, seeks,
and host loop wraps. Splice's `loop` / `oneshot` category determines playback
behavior; duration (up to 3 seconds) is only a fallback for missing categories.
One-shots trigger once at the start of each bar, then play to completion.

The player's ½ / 1× / 2× selector is remembered per sample for the current app
session. It controls playback speed consistently: ½ plays at half the normal
synced speed and 2× at double speed. With a DAW connected, effective source BPM
is `sourceBpm / speed`, so the stretch ratio is `hostBpm / sourceBpm * speed`.
For example, a 200 BPM loop with 2× uses a 100 BPM source interpretation; at a
120 BPM host tempo the render ratio is 1.2 instead of 0.6. Without a DAW the
selector controls preview speed with pitch preserved. One-shots and samples
without BPM use the selected speed directly. The DAW WAV drag control uses the
same speed as bridge playback.

Rendered loop duration is trimmed to sample metadata, decoder delay is removed
before stretching, and offline SoundTouch uses the source sample rate and full
correlation search. New render cache names avoid reusing older WAVs.
Both the app and the bridge plugin must be rebuilt/updated for these changes.

## Build

```sh
cmake -S plugins/splicerr-daw-bridge -B plugins/splicerr-daw-bridge/build -DCMAKE_BUILD_TYPE=Release
cmake --build plugins/splicerr-daw-bridge/build --config Release
```

The CMake configure step downloads JUCE `8.0.13` with `FetchContent`.

On macOS, the build creates AU, VST3, and Standalone targets. With
`COPY_PLUGIN_AFTER_BUILD` enabled, JUCE also copies plugin bundles to the
standard user plugin folders when possible.

## Protocol

Example packet:

```json
{
  "source": "splicerr-bridge",
  "version": 1,
  "playing": true,
  "bpm": 128.0,
  "ppqPosition": 42.0,
  "timeInSeconds": 19.25,
  "packetSentAtMs": 1781808000000,
  "audioPort": 49231,
  "timeSignatureNumerator": 4,
  "timeSignatureDenominator": 4,
  "sampleRate": 48000.0
}
```

Sample load packet sent by the app to `audioPort`:

```json
{
  "source": "splicerr-app",
  "version": 1,
  "uuid": "sample-uuid",
  "path": "/absolute/path/to/rendered.wav",
  "oneShot": false,
  "durationMs": 8000,
  "sourceBpm": 120,
  "renderedBpm": 128
}
```
