import random, sys
size, seed = sys.argv[1], int(sys.argv[2]); random.seed(seed)
def pads(n, hi): return sorted(random.sample(range(hi + 1), n))
if size == "tiny": n = random.randint(2, 7); p = pads(n, 20); k = random.randint(1, n - 1)
elif size == "small": n = 300; p = pads(n, 10**4); k = random.randint(1, n - 1)
elif size == "k1": n = 100000; p = pads(n, 10**9); k = 1
elif size == "kmax": n = 100000; p = pads(n, 10**9); k = n - 1
elif size == "large": n = 100000; p = pads(n, 10**9); k = random.randint(1, 1000)
elif size == "large_k": n = 100000; p = pads(n, 10**9); k = random.randint(50000, n - 1)
else: n = 100000; p = sorted(set([0, 10**9] + [random.randint(0, 10**6) for _ in range(n - 2)])); n = len(p); k = 3
print(n, k); print(*p)
