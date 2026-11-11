## Merging intervals
Overlapping intervals are easy to merge once they're **sorted by start**. Then walk left to right, keeping one "current raft":

- If the next mat starts at or before the raft's end (`l ≤ end`), it joins: `end = max(end, r)`.
- Otherwise the raft is finished. Count it and start a new raft from this mat.

```
sorted: [1,3] [2,6] [8,10] [10,11]
raft [1,3] + [2,6] → [1,6]
[8,10] starts after 6 → close [1,6] (length 5), new raft [8,10]
[10,11] touches → [8,11]        → close (length 3)
rafts = 2, total = 8
```

### Watch out
- **Touching** counts as joining, so use `≤`, not `<`.
- Use `max(end, r)`, because a short mat can sit completely inside a long one.
- Don't forget to close the **last** raft after the loop.
