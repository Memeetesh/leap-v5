## Binary search on the answer
Sometimes it's hard to compute the answer directly, but easy to **check** a guess.

Guess: *"every hop is at most D."* Can the frog finish in ≤ k hops? Check greedily: from where you stand, hop to the **farthest** pad within D, and count the hops.

The key observation is that if D works, any bigger D works too:
```
D:     1  2  3  4  5  6  7 ...
works: ✗  ✗  ✗  ✗  ✓  ✓  ✓
```
So binary search on D for the first ✓.

- The smallest possible D is the biggest single gap (no hop can be shorter).
- The largest is the whole distance (one hop).

### In code
```python
lo, hi = max_gap, p[-1] - p[0]
while lo < hi:
    mid = (lo + hi) // 2
    if hops_needed(mid) <= k: hi = mid
    else: lo = mid + 1
```

### Watch out
`hops_needed` must be O(n) (pointer only moves forward), so the whole thing is O(n log(distance)).
