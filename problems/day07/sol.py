import sys
d = sys.stdin.buffer.read().split()
n, k = int(d[0]), int(d[1])
first = {0: 0}  # prefix sum -> earliest index where it appeared
s = best = 0
for i, x in enumerate(map(int, d[2:2 + n]), 1):
    s += x
    j = first.get(s - k)
    if j is not None and i - j > best: best = i - j
    if s not in first: first[s] = i
print(best)
