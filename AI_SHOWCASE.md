# When Circuit 01 quietly becomes Circuit 02

**Reflex Arena · Cloud9 event mini game · Ahmad Kayali**  
[Play a duel](https://murhadkayali-glitch.github.io/reflex-arena/) · [Inspect the generator](ReflexCards.kt) · [Run the release check](#release-check-source)

At a crowded booth, two visitors have twenty seconds each. The first visitor hits **F**. At the next station, another player starts the same numbered circuit and sees **J**. Both games could pass every check for balanced difficulty. Would the two scores still describe the same challenge?

That is a failure I simulated during release testing. It was never reported by a player.

## What a circuit number promises

In [the original build](https://github.com/murhadkayali-glitch/reflex-arena/tree/183976ee365de9d435de14f7799ec184b088837f), JetBrains Kotlin Playground ran a seeded generator. Its output became a numbered set of 64 circuits. The browser reads the resulting JavaScript array offline. Each wave gives the player four targets and one chance to resist pressing a key. A lowercase letter means **wait**.

| Opening wave | Beat 1 | Beat 2 | Beat 3 | Beat 4 | Beat 5 |
| --- | --- | --- | --- | --- | --- |
| Circuit 01 | F | K | J | **wait · k** | D |
| Circuit 02 | J | D | **wait · j** | K | F |

Rotate the array by one position. All 64 circuits survive, each wave stays balanced, yet the first decision changes and the first trap arrives a second earlier. Two stations using different builds could now disagree about Circuit 01. A single-device duel still shares one deck.

## Where AI and PyCharm entered the build

OpenAI ChatGPT and Codex assisted with the original implementation and tests. For the December 30 release check, Codex compared the [build script](build.js) with the [play test](test_play.py). The build validates each card before writing it. The play test exercises a duel on the first circuit. That left a useful question for an independent check: does the JavaScript already on disk still match the approved Kotlin output, position by position?

Codex drafted a small Python check. I used **PyCharm Community 2022.3.3** through its Linux command-line tools to format and inspect that check. Its formatter changed the layout. Comparing Python syntax trees before and after formatting confirmed that the logic stayed the same.

The interesting result came from PyCharm's spelling inspection. It flagged `dfjk` on line 12 and `DFJK` on line 18 of the formatted draft. Both strings are intentional. But why maintain the same four keys twice? A future edit to just one string would give the tests conflicting definitions of a lane.

```python
LANES = ('D', 'F', 'J', 'K')
TRAPS = [key.lower() for key in LANES]
```

The revised check derives both expectations from one definition. On reinspection, PyCharm reported zero spelling issues in the audit script, down from two. The encoded game data stayed untouched. PyCharm also reported that the temporary project had no configured interpreter. The actual tests ran separately with system Python 3. This distinction matters: the IDE flagged the strings that led to the refactor, while an executable counterexample established why order matters.

### Reproduce the decision

Save the [code below](#release-check-source) as `audit_circuits.py` beside `circuits.js` and run `python3 audit_circuits.py` from the repository root. It uses the Python standard library and reads two files. Run it **before** rebuilding, because a rebuild would overwrite a stale JavaScript array and hide the evidence.

| Input tested | Result | What the check protects |
| --- | --- | --- |
| Published deck | Pass | 64 circuits, 256 waves, 1,024 targets, 256 traps |
| Replace the first card with the second | Reject | A choice must not silently duplicate another |
| Capitalize the first card | Reject | A wait cue must not turn into a target |
| Move the first card to the end | Reject | A circuit number must keep its meaning across builds |

The last three cases mutate a copy in memory. The first two fail structural checks. The last case only fails when the two lists are compared **in order**. Comparing sets would have missed it.

## What changed for the next booth build

The release process now has two distinct checks. The Python audit can flag a mismatch before a volunteer copies the game to another laptop. The browser test exercises the handoff between keyboard and touch. Running the first check adds no code to a visitor's device.

This test treats the saved Kotlin output as the reference. Changing both files together could pass it. It also cannot account for screen latency or the advantage of watching a previous player. Those questions need a live queue and physical devices.

*Workflow disclosure · The initial submission used JetBrains Kotlin Playground. The PyCharm work took place during the subsequent test update, before the submission deadline. ChatGPT/Codex assisted with the code, tests and this write-up. Neither Junie nor Air was used.*

## Release check source

<details>
<summary>Expand the complete Python check and its three negative controls</summary>

```python
"""Check every circuit delivered to the browser, including its position in the deck."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
LANES = ('D', 'F', 'J', 'K')
TRAPS = [key.lower() for key in LANES]


def check(cards, expected):
    if len(cards) != 64 or len(set(cards)) != 64:
        raise ValueError("Expected 64 unique circuits")
    for i, card in enumerate(cards, 1):
        if len(card) != 20 or sorted(k for k in card if k.islower()) != TRAPS:
            raise ValueError(f"Circuit {i}: trap distribution")
        if any(x.upper() == y.upper() for x, y in zip(card, card[1:])):
            raise ValueError(f"Circuit {i}: consecutive lanes")
        for j in range(0, 20, 5):
            wave = card[j:j + 5]
            if sorted(k for k in wave if k.isupper()) != list(LANES) or not (
                    wave[0] + wave[-1]).isupper():
                raise ValueError(f"Circuit {i}: wave {j // 5 + 1}")
    if cards != expected:
        raise ValueError('Circuit order or content differs from Kotlin output')


def main():
    expected = (ROOT / 'ReflexCards.txt').read_text().split()
    raw = (ROOT / 'circuits.js').read_text()
    cards = json.loads(raw[raw.index('['):raw.rindex(']') + 1])
    check(cards, expected)
    print('PASS: 64 circuits, 256 waves, 1024 targets, 256 traps. Order matches.')
    for label, first in [('duplicate', cards[1]), ('missing trap', cards[0].upper())]:
        try:
            check([first] + cards[1:], expected)
        except ValueError as error:
            print(label, 'rejected:', error)
        else:
            raise AssertionError(label)
    try:
        check(cards[1:] + cards[:1], expected)
    except ValueError as error:
        print('rotated deck rejected:', error)
    else:
        raise AssertionError('rotated deck')


if __name__ == '__main__':
    main()
```

</details>
