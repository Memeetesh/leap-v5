Two names are twins exactly when sorting their letters gives the same string.
---
Map each sorted name to how many names have it. A group of v names makes v·(v−1)/2 pairs.
---
```
count = empty map
for each name w: count[sort(w)] += 1
answer = sum over groups of v * (v - 1) / 2
```
