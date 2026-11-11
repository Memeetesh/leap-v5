import sys
from collections import Counter
d = sys.stdin.read().split()
c = Counter(''.join(sorted(w)) for w in d[1:1 + int(d[0])])
print(sum(v * (v - 1) // 2 for v in c.values()))
