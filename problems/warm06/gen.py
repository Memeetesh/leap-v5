import random, sys
size, seed = sys.argv[1], int(sys.argv[2]); random.seed(seed)
n = {"tiny": random.randint(1, 8), "small": random.randint(2, 100), "one": 1, "large": 10**5}[size]
hi = 20 if size == "tiny" else 10**9
print(n)
print(*[random.randint(1, hi) for _ in range(n)])
