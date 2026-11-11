Frog songs are written in a secret notation made only of the six characters `( ) [ ] { }`. A song is **balanced** when every opening croak is closed by the matching kind, in the right order:

- `([]){}` is balanced.
- `(]` isn't, because the wrong kind closes it.
- `((` isn't, because nothing closes it.
- `)(` isn't, because it closes before it opens.

For each song, say whether it's balanced.

### Input
- The first line has **T**.
- Each of the next **T** lines has one song, using only the characters `()[]{}`.

### Output
For each song, print `YES` if it's balanced, otherwise `NO`.

### Constraints
- 1 ≤ T ≤ 10<sup>5</sup>
- Each song has at least 1 character.
- The songs have at most 10<sup>6</sup> characters in total.

> Use a **stack**: push each opening croak, and pop when its partner arrives. Very deep nesting can crash a recursive solution, so loop instead.
