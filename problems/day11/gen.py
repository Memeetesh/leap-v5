import random, sys
size, seed = sys.argv[1], int(sys.argv[2]); random.seed(seed)
if size == "tiny": n, q, M = random.randint(1, 6), random.randint(1, 6), 5
elif size == "small": n, q, M = 200, 200, 100
else: n, q, M = 100000, 100000, 10**9
a = [random.randint(-M, M) for _ in range(n)]
if size == "dups": a = [random.choice([-7, 0, 7, 10**9]) for _ in range(n)]
xs = [random.choice(a) + random.randint(-1, 1) if random.random() < .6 else random.randint(-M, M) for _ in range(q)]
if size == "extremes": xs = [random.choice([-10**9, 10**9, -10**9 + 1, 10**9 - 1]) for _ in range(q)]
xs = [max(-10**9, min(10**9, x)) for x in xs]
print(n, q); print(*a); print('\n'.join(map(str, xs)))
