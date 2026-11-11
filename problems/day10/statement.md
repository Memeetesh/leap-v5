The frogs have laid **n** lotus mats along a straight stream. Mat **i** covers the stretch from **l<sub>i</sub>** to **r<sub>i</sub>**.

Mats that overlap or **touch**, so that one starts exactly where another ends, join into a single raft. Joining is contagious: if A joins B and B joins C, all three are one raft.

How many rafts are there, and how much of the stream do they cover in total?

### Input
- The first line has **n**.
- Each of the next **n** lines has two integers **l<sub>i</sub>** and **r<sub>i</sub>**.

### Output
Print two integers: the number of rafts, and the total length of stream covered.

### Constraints
- 1 ≤ n ≤ 2 × 10<sup>5</sup>
- 0 ≤ l<sub>i</sub> ≤ r<sub>i</sub> ≤ 10<sup>9</sup>
- A mat with l<sub>i</sub> = r<sub>i</sub> has length 0, but it still counts as a raft or joins one.

### Explanation of sample 1
[1, 3] and [2, 6] overlap, giving the raft [1, 6] with length 5. [8, 10] and [10, 11] touch, giving the raft [8, 11] with length 3. That's 2 rafts covering 5 + 3 = 8.
