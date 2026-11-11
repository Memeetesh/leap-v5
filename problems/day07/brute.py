n, k = map(int, input().split()); a = list(map(int, input().split()))
best = 0
for i in range(n):
    s = 0
    for j in range(i, n):
        s += a[j]
        if s == k: best = max(best, j - i + 1)
print(best)
