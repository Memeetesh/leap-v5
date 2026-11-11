Every lily pad has a number painted on it. Two frogs become friends when the numbers on their pads add up to exactly **k**.

There are **n** frogs, and frog **i** sits on a pad numbered **a<sub>i</sub>**. How many pairs of frogs **(i, j)** with **i < j** can become friends?

### Input
- The first line has **n** and **k**.
- The second line has **n** integers a<sub>1</sub>, …, a<sub>n</sub>.

### Output
Print the number of pairs (i, j) with i < j and a<sub>i</sub> + a<sub>j</sub> = k.

### Constraints
- 1 ≤ n ≤ 2 × 10<sup>5</sup>
- −10<sup>9</sup> ≤ a<sub>i</sub> ≤ 10<sup>9</sup>
- −2 × 10<sup>9</sup> ≤ k ≤ 2 × 10<sup>9</sup>

> Checking every pair is too slow for n = 2 × 10<sup>5</sup>. Can you do it in one pass?

### Explanation of sample 1
The pairs are (1, 2) with 1 + 5, and (3, 4) with 3 + 3. That's 2 pairs.
