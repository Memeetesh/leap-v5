Sort the mats by where they start. Then neighbours in the list are the only ones that can join.
---
Keep the current raft's [start, end]. A mat with `l ≤ end` extends it to `max(end, r)`. Otherwise close the raft and start a new one.
---
```
sort mats by l
cur = first mat, rafts = 0, total = 0
for each next mat (l, r):
    if l <= cur.end: cur.end = max(cur.end, r)
    else: rafts++, total += cur.end - cur.start, cur = (l, r)
rafts++, total += cur.end - cur.start
print rafts, total
```
