It's the end of Week 1, and the frog wants one long run of hops. The pads are in a row, and pad **i** gives the frog **a<sub>i</sub>** energy, which can be negative because some pads are slippery.

The frog picks a run of **consecutive** pads to hop across, and its total energy along the run has to be **exactly k**. What's the longest run it can make?

### Input
- The first line has **n** and **k**.
- The second line has **n** integers a<sub>1</sub>, …, a<sub>n</sub>.

### Output
Print the length of the longest run of consecutive pads whose energies add up to exactly **k**. If there's no such run, print `0`.

### Constraints
- 1 ≤ n ≤ 2 × 10<sup>5</sup>
- −10<sup>9</sup> ≤ a<sub>i</sub> ≤ 10<sup>9</sup>
- −10<sup>14</sup> ≤ k ≤ 10<sup>14</sup>

> The values can be negative, so a sliding window won't work here. Think about prefix sums and remembering where you've seen each one.

### Explanation of sample 1
Pads 1 to 4 give 1 + 2 − 1 + 3 = 5, a run of length 4. Pads 2 to 6 give 2 − 1 + 3 + 0 + 4 = 8, which doesn't qualify. No run longer than 4 sums to 5.
