from itertools import combinations
n, k = map(int, input().split()); p = list(map(int, input().split()))
best = None
for r in range(0, n - 1):  # choose r intermediate pads to land on
    if r + 1 > k: break
    for mids in combinations(p[1:-1], r):
        path = [p[0], *mids, p[-1]]
        m = max(b - a for a, b in zip(path, path[1:]))
        best = m if best is None else min(best, m)
print(best)
