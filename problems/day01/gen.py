import random, sys
size, seed = sys.argv[1], int(sys.argv[2]); random.seed(seed)
if size == "tiny": n, hi = random.randint(1, 6), 5
elif size == "small": n, hi = random.randint(1, 100), 1000
elif size == "one": n, hi = 1, 10**9
else: n, hi = 200000, 10**9
a = [random.randint(0, hi) for _ in range(n)]
if size == "tie": a = [random.randint(0, 50) for _ in range(1000)]; a[17] = a[600] = a[999] = 99; n = 1000
if size == "max": a = [10**9] * n
print(n); print(*a)
