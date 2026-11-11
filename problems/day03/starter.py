import sys
d = sys.stdin.buffer.read().split()
n, k = int(d[0]), int(d[1])
a = list(map(int, d[2:2 + n]))

# your code here: count pairs i < j with a[i] + a[j] == k
