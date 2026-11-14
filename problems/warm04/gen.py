import random, sys
size, seed = sys.argv[1], int(sys.argv[2]); random.seed(seed)
if size == "tiny": n, hi = random.randint(1, 8), 20
elif size == "small": n, hi = random.randint(2, 100), 1000
elif size == "large": n, hi = 10**5, 10**9
n = 10**5 if size == "max" else n
a = [10**9] * n if size == "max" else [random.randint(0, hi) for _ in range(n)]
print(n)
print(*a)
