import sys
d = sys.stdin.buffer.read().split()
n, k = int(d[0]), int(d[1])
a = sorted(map(int, d[2:2 + n]))
i, j, c = 0, n - 1, 0
while i < j:
    if a[i] + a[j] <= k: c += j - i; i += 1
    else: j -= 1
print(c)
