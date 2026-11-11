It rained all night. There are **n** lily pads in a row, and pad **i** collected **a<sub>i</sub>** millimetres of water.

The frogs have **q** questions, each of the form *"how much water is there in total on pads l through r?"* Answer all of them.

### Input
- The first line has **n** and **q**.
- The second line has **n** integers a<sub>1</sub>, …, a<sub>n</sub>.
- Each of the next **q** lines has two integers **l** and **r**.

### Output
For each question, print a<sub>l</sub> + a<sub>l+1</sub> + … + a<sub>r</sub> on its own line.

### Constraints
- 1 ≤ n, q ≤ 10<sup>5</sup>
- 0 ≤ a<sub>i</sub> ≤ 10<sup>9</sup>
- 1 ≤ l ≤ r ≤ n

> Adding up each range from scratch can take n × q ≈ 10<sup>10</sup> steps, which is far too slow. Precompute something once so that each question is answered instantly.
