import sys
d = sys.stdin.buffer.read().split()
n, k = int(d[0]), int(d[1])
p = list(map(int, d[2:2 + n]))

def hops(D):  # greedy: always hop to the farthest pad within D
    h, cur, i = 0, p[0], 0
    while cur < p[-1]:
        j = i
        while j + 1 < n and p[j + 1] - cur <= D: j += 1
        if j == i: return n  # stuck
        i, cur, h = j, p[j], h + 1
    return h

lo = max(p[i + 1] - p[i] for i in range(n - 1)); hi = p[-1] - p[0]
while lo < hi:
    mid = (lo + hi) // 2
    if hops(mid) <= k: hi = mid
    else: lo = mid + 1
print(lo)
