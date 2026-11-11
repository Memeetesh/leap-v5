Each evening the frogs sing a song, one letter per croak. Most letters get croaked more than once, but the frogs always notice the **first letter that is croaked exactly once in the whole song**. That's the lonely croak.

For each song, find its lonely croak.

### Input
- The first line has **T**, the number of songs.
- Each of the next **T** lines has one song of lowercase English letters.

### Output
For each song, print its first letter that appears exactly once in it. If no letter appears exactly once, print `-1`.

### Constraints
- 1 ≤ T ≤ 10<sup>5</sup>
- Each song has at least 1 letter.
- The songs have at most 5 × 10<sup>5</sup> letters in total.

### Explanation of the sample
- `ribbit`: `r` appears once, so it's the answer.
- `aabb`: every letter appears twice, so print `-1`.
- `frog`: `f` appears once, so it's the answer.
