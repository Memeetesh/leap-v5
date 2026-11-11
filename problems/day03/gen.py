import random, sys
size, seed = sys.argv[1], int(sys.argv[2]); random.seed(seed)
if size == "tiny": n = random.randint(1, 7); a = [random.randint(-3, 3) for _ in range(n)]; k = random.randint(-4, 4)
elif size == "small": n = 300; a = [random.randint(-20, 20) for _ in range(n)]; k = random.randint(-20, 20)
elif size == "dups": n = 2000; a = [random.choice([1, 2, 3, 4]) for _ in range(n)]; k = 5
elif size == "neg": n = 5000; a = [random.randint(-10**9, 0) for _ in range(n)]; k = a[0] + a[1]
elif size == "large": n = 200000; a = [random.randint(-10**9, 10**9) for _ in range(n)]; k = a[5] + a[77]
elif size == "large_narrow": n = 200000; a = [random.randint(-1000, 1000) for _ in range(n)]; k = 7
elif size == "none": n = 200000; a = [2 * random.randint(0, 10**8) for _ in range(n)]; k = 1
else: n = 200000; a = [10**9] * n; k = 2 * 10**9
print(n, k); print(*a)
