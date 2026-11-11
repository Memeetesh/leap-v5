The sum of pads j+1..i equals `prefix[i] − prefix[j]`. You want that difference to be exactly k.
---
While walking, store the **earliest** index of each prefix sum in a hash map. At each i, look up `prefix[i] − k`.
---
```
first = {0: 0}, s = 0, best = 0
for i in 1..n:
    s += a[i]
    if (s - k) in first: best = max(best, i - first[s - k])
    if s not in first: first[s] = i
print best
```
