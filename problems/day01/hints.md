You only need one loop. Keep a running total and remember the biggest value you've seen so far.
---
To return the **first** pad on a tie, update the best only when the new value is strictly greater (`>`), not greater-or-equal.
---
```
total = 0, best = -1, pos = 0
for i from 1 to n:
    total += a[i]
    if a[i] > best: best = a[i], pos = i
print total, pos
```
