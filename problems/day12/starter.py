import sys
d = sys.stdin.buffer.read().split()
n, k = int(d[0]), int(d[1])
p = list(map(int, d[2:2 + n]))

# your code here: smallest possible longest hop using at most k hops
