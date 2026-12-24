# Reflex Arena

A 20-second reaction game for a busy event booth. One laptop or touchscreen is enough for a two-player match. No sign-in, speakers, paid APIs or network needed.

## Play

[Download the standalone game](https://github.com/murhadkayali-glitch/reflex-arena/raw/refs/heads/main/Reflex-Arena.html) and open the saved HTML file in Chrome. Alternatively download the repository and open index.html with its sibling files in place. No package installation or server is required.

1. Pick a circuit at the bottom of the menu. Try 01 for the video sequence.
2. Choose solo or duel. Tap the solid pad or press D, F, J or K. Let a striped red WAIT signal expire.
3. In duel mode, pass the same device to player two. Both get the same circuit and deadlines. Open Breakdown to compare the four waves.
4. Escape or leaving the tab abandons the current turn. Only the five highest completed scores are retained locally if browser storage is available. No names are collected.

## Why a circuit compiler?

A randomly generated sequence can give one player more traps or a run of easy repeats. ReflexCards.kt generates the actual game content in JetBrains Kotlin Playground, Kotlin 2.5.0 on JVM. Its 64 seeds produce 64 distinct twenty-signal circuits. Each five-signal wave contains all four target lanes plus a single trap, never first or last. A lane cannot repeat immediately. Each lane hosts exactly one trap per match. Lowercase letters are traps.

Run ReflexCards.kt at https://play.kotlinlang.org/ and compare the 64 output lines after the verification message with ReflexCards.txt. To rebuild, save just those lines in ReflexCards.txt and run **node build.js** from the repository root. The build rechecks the invariants and writes circuits.js and the self-contained HTML. Kotlin is a build-time tool. The browser needs only JavaScript at runtime.

## Timing and scoring

A monotonic clock sets a fixed one-second cadence. Windows narrow from 900 to 810, 720 and 630 ms. One decision per signal prevents repeated scoring. Hits earn 100 base points, up to 100 for speed and up to 50 for a streak. Safe traps earn 50. Mistakes reset the streak and cost up to 50, with a zero floor. Position, letter and stripes complement color. Device latency, background load and practice can affect scores. These are gameplay timings, not measurements of health or competitive rankings.

## Testing

Optional test harness: Python 3, Playwright, Chromium. Set CHROME_PATH to your browser executable and run **python test_play.py** from this directory. It runs offline against both builds with a controlled clock, checks equivalent keyboard and touch runs, and exercises mistakes, traps, mobile width and the results screen. The demo uses scripted inputs to show the game, not a claim of human scores.

## Credits

Ahmad Kayali, individual entry. OpenAI ChatGPT/Codex helped design, implement, test and document the game. OpenAI image generation produced the static arena background. The original project code is under MIT. Bundled Barlow Condensed, DM Mono and Space Grotesk fonts retain their respective SIL Open Font License notices in the three font-specific text files. No official team assets, music, game footage or player data.
