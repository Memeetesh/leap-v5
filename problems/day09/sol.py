import sys
d = sys.stdin.read().split()
n = int(d[0])
fs = sorted(zip(d[1:2 * n + 1:2], map(int, d[2:2 * n + 2:2])), key=lambda f: (-f[1], f[0]))
print('\n'.join(f[0] for f in fs))
