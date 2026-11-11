You're asked about many ranges of the same array. What could you compute **once** that makes every range sum quick?
---
Let `p[i]` be the sum of the first i values (with `p[0] = 0`). The sum of pads l..r is `p[r] − p[l−1]`.
---
```
p[0] = 0
for i in 1..n: p[i] = p[i-1] + a[i]
for each question (l, r): print p[r] - p[l-1]
```
