The pond has **n** measuring spots, and spot **i** is **a<sub>i</sub>** centimetres deep.

A young frog asks **q** questions. Each question is a number **x**: *"At how many spots is the water no deeper than x?"* Answer each one.

### Input
- The first line has **n** and **q**.
- The second line has **n** integers a<sub>1</sub>, …, a<sub>n</sub>.
- Each of the next **q** lines has one integer **x**.

### Output
For each question, print the number of spots with a<sub>i</sub> ≤ x, each on its own line.

### Constraints
- 1 ≤ n, q ≤ 10<sup>5</sup>
- −10<sup>9</sup> ≤ a<sub>i</sub>, x ≤ 10<sup>9</sup>

> Scanning all n spots for every question takes 10<sup>10</sup> steps. Sort once, then **binary search** each question in about 17 steps. In C++ look up `upper_bound`, in Python `bisect`.
