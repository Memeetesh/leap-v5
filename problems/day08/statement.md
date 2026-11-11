A log is floating across the pond, and it can carry at most **k** grams. There are **n** frogs, and frog **i** weighs **a<sub>i</sub>** grams. Some weights are negative: those frogs are carrying balloons.

Exactly two frogs ride the log at a time. How many pairs of frogs **(i, j)** with **i < j** can ride it together, meaning **a<sub>i</sub> + a<sub>j</sub> ≤ k**?

### Input
- The first line has **n** and **k**.
- The second line has **n** integers a<sub>1</sub>, …, a<sub>n</sub>.

### Output
Print the number of pairs (i, j) with i < j and a<sub>i</sub> + a<sub>j</sub> ≤ k.

### Constraints
- 1 ≤ n ≤ 2 × 10<sup>5</sup>
- −10<sup>9</sup> ≤ a<sub>i</sub> ≤ 10<sup>9</sup>
- −2 × 10<sup>9</sup> ≤ k ≤ 2 × 10<sup>9</sup>

> Week 2 starts with **two pointers**. Pairs don't care about order, so sort the weights first. Then one pointer at each end tells you a lot at once.

### Explanation of sample 1
The pairs that fit are 4+1, 1+3, 1+5, 1+2, 3+2 and 4+2, which is 6 pairs.
