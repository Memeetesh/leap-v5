import sys
d = sys.stdin.buffer.read().split()
n, q = int(d[0]), int(d[1])
a = list(map(int, d[2:2 + n]))
xs = list(map(int, d[2 + n:2 + n + q]))

out = []
# your code here: for each x, append how many a[i] <= x (as a string)
print("\n".join(out))
