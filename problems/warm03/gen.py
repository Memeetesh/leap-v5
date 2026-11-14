import random, sys
size, seed = sys.argv[1], int(sys.argv[2]); random.seed(seed)
if size == "tiny": n, lo, hi = random.randint(1, 8), -10, 10
elif size == "small": n, lo, hi = random.randint(2, 50), -100, 100
elif size == "neg": n, lo, hi = 1000, -10**9, -1
elif size == "one": n, lo, hi = 1, -10**9, 10**9
else: n, lo, hi = 10**5, -10**9, 10**9
print(n)
print(*[random.randint(lo, hi) for _ in range(n)])
