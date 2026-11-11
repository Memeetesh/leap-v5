import random, sys
size, seed = sys.argv[1], int(sys.argv[2]); random.seed(seed)
N = 200000
if size == "tiny": h = [random.randint(1, 4) for _ in range(random.randint(1, 7))]
elif size == "small": h = [random.randint(1, 50) for _ in range(300)]
elif size == "increasing": h = list(range(1, N + 1))
elif size == "decreasing": h = list(range(N, 0, -1))
elif size == "large": h = [random.randint(1, 10**9) for _ in range(N)]
elif size == "equal": h = [7] * N
else: h = [10**9 - i if i % 2 else i + 1 for i in range(N)]
print(len(h)); print(*h)
