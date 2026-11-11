import random, sys
size, seed = sys.argv[1], int(sys.argv[2]); random.seed(seed)
if size == "tiny": n, q, hi = random.randint(1, 6), random.randint(1, 6), 9
elif size == "small": n, q, hi = 100, 100, 1000
elif size == "single": n, q, hi = 1, 100000, 10**9
else: n, q, hi = 100000, 100000, 10**9
a = [hi if size == "max" else random.randint(0, hi) for _ in range(n)]
qs = []
for _ in range(q):
    l, r = sorted((random.randint(1, n), random.randint(1, n)))
    if size == "max" and random.random() < 0.3: l, r = 1, n
    qs.append(f"{l} {r}")
print(n, q); print(*a); print('\n'.join(qs))
