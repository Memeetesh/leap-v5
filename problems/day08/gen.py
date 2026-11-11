import random, sys
size, seed = sys.argv[1], int(sys.argv[2]); random.seed(seed)
if size == "tiny": n = random.randint(1, 7); a = [random.randint(-4, 4) for _ in range(n)]; k = random.randint(-6, 6)
elif size == "small": n = 300; a = [random.randint(-50, 50) for _ in range(n)]; k = random.randint(-60, 60)
elif size == "neg": n = 200000; a = [random.randint(-10**9, 10**9) for _ in range(n)]; k = -10**9
elif size == "large": n = 200000; a = [random.randint(-10**9, 10**9) for _ in range(n)]; k = random.randint(-10**8, 10**8)
elif size == "all_fit": n = 200000; a = [random.randint(-10**9, 10**9) for _ in range(n)]; k = 2 * 10**9
elif size == "none": n = 200000; a = [random.randint(0, 10**9) for _ in range(n)]; k = -1
else: n = 200000; a = [random.choice([1, 2, 3]) for _ in range(n)]; k = 4
print(n, k); print(*a)
