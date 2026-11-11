import sys
d = sys.stdin.buffer.read().split()
n, q = int(d[0]), int(d[1])
a = list(map(int, d[2:2 + n]))
queries = list(map(int, d[2 + n:2 + n + 2 * q]))  # l1, r1, l2, r2, ...

out = []
# your code here: for each (l, r), append the sum of a[l-1 .. r-1] as a string
print("\n".join(out))
