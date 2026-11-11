import random, sys
size, seed = sys.argv[1], int(sys.argv[2]); random.seed(seed)
if size == "tiny": n = random.randint(1, 7); a = [random.randint(-3, 3) for _ in range(n)]; k = random.randint(-3, 3)
elif size == "small": n = 300; a = [random.randint(-10, 10) for _ in range(n)]; k = random.randint(-15, 15)
elif size == "zeros": n = 200000; a = [0] * n; k = 0
elif size == "neg": n = 200000; a = [random.randint(-10**9, -1) for _ in range(n)]; k = sum(a[1000:150000])
elif size == "large": n = 200000; a = [random.randint(-100, 100) for _ in range(n)]; k = random.randint(-500, 500)
elif size == "large_hit": n = 200000; a = [random.randint(-10**9, 10**9) for _ in range(n)]; k = sum(a[3:199990])
else: n = 200000; a = [2 * random.randint(-10**8, 10**8) for _ in range(n)]; k = 1
print(n, k); print(*a)
