import sys
d = sys.stdin.buffer.read().split()
n, k = int(d[0]), int(d[1])
seen, pairs = {}, 0
for x in map(int, d[2:2 + n]):
    pairs += seen.get(k - x, 0)
    seen[x] = seen.get(x, 0) + 1
print(pairs)
