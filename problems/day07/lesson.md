## Prefix sums + hash map
Combine two ideas from this week. With prefix sums, the run of pads **j+1 … i** sums to **`p[i] − p[j]`**. We want that to equal k:

> p[i] − p[j] = k   ⟺   p[j] = p[i] − k

So as you walk, for each i ask: *"Have I seen the prefix sum `p[i] − k` before? Where was it **first**?"* The earliest j gives the longest run ending at i.

```
k = 5,  a: 1  2 -1  3  0  4
p:      0  1  3  2  5  5  9
i=4: p=5, need 0 → first seen at j=0 → length 4 ✓
```

### In code
```python
first = {0: 0}       # prefix sum -> earliest index
s = best = 0
for i, x in enumerate(a, 1):
    s += x
    if s - k in first:
        best = max(best, i - first[s - k])
    first.setdefault(s, i)   # keep the EARLIEST
```

### Watch out
Values can be negative, so a sliding window doesn't work. And only record a prefix sum the **first** time you see it.
