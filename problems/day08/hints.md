Order doesn't matter for pairs, so sort the weights first.
---
With i at the start and j at the end: if `a[i] + a[j] ≤ k`, then a[i] pairs with everyone from i+1 to j. Add `j − i` and move i. Otherwise move j.
---
```
sort a
i = 0, j = n - 1, count = 0
while i < j:
    if a[i] + a[j] <= k: count += j - i; i++
    else: j--
print count
```
