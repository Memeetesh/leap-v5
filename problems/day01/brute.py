n = int(input()); a = list(map(int, input().split()))
total, best = 0, 0
for i in range(n):
    total += a[i]
    if a[i] > a[best]: best = i
print(total, best + 1)
