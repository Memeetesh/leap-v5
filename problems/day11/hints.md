If the depths were sorted, all the spots that are ≤ x would sit together at the start.
---
Sort once. For each x, binary search for the first position whose value is greater than x. That position is the count.
---
```
sort a
for each x:
    lo = 0, hi = n
    while lo < hi:
        mid = (lo + hi) / 2
        if a[mid] <= x: lo = mid + 1 else: hi = mid
    print lo
```
