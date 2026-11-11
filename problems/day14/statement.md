It's the last day of Week 2. **n** frogs sit in a row, and frog **i** has height **h<sub>i</sub>**. Every frog looks to its **right** for the nearest frog that is **strictly taller** than itself.

For each frog, print the position of that taller frog, or `-1` if no frog to its right is taller.

### Input
- The first line has **n**.
- The second line has **n** integers h<sub>1</sub>, …, h<sub>n</sub>.

### Output
Print **n** integers on one line: for each frog, the **1-based** position of the nearest strictly taller frog to its right, or `-1`.

### Constraints
- 1 ≤ n ≤ 2 × 10<sup>5</sup>
- 1 ≤ h<sub>i</sub> ≤ 10<sup>9</sup>

> Checking every frog to the right is O(n²), too slow for a decreasing row. Keep a **stack** of frogs that are still waiting for an answer. Each frog is pushed and popped at most once, so the whole thing is O(n).

### Explanation of the sample
- Frog 1 (height 3) sees frog 3 (height 4).
- Frog 2 (1) sees frog 3 (4).
- Frog 3 (4) sees frog 5 (5).
- Frog 4 (1) sees frog 5 (5).
- Frogs 5 and 6 have no taller frog to their right.
