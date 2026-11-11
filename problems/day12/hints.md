Instead of finding the best D directly, ask: "if every hop is at most D, can I finish in k hops?"
---
To check a D greedily, always hop to the farthest pad you can reach. If the hop count is ≤ k, D works. Bigger D's always work too, so binary search.
---
```
check(D): hops = 0, i = 0
    while i < n-1: move i to the farthest pad with p[j] - p[i] <= D; hops++
    return hops <= k
lo = biggest gap, hi = p[n-1] - p[0]
while lo < hi: mid = (lo+hi)/2; if check(mid): hi = mid else lo = mid+1
print lo
```
