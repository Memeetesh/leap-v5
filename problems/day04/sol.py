import sys
from collections import Counter
d = sys.stdin.read().split()
out = []
for w in d[1:1 + int(d[0])]:
    c = Counter(w)
    out.append(next((ch for ch in w if c[ch] == 1), '-1'))
print('\n'.join(out))
