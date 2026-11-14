import random, sys
size, seed = sys.argv[1], int(sys.argv[2]); random.seed(seed)
if size == "tiny":
    n, k = random.randint(1, 8), random.randint(1, 10); h = [random.randint(1, 10) for _ in range(n)]
elif size == "small":
    n, k = random.randint(2, 100), random.randint(1, 1000); h = [random.randint(1, 1000) for _ in range(n)]
elif size == "equal":
    n, k = 1000, 500; h = [random.choice([499, 500, 500, 501]) for _ in range(n)]
elif size == "none":
    n, k = 1000, 10**9; h = [random.randint(1, 10**9) for _ in range(n)]
elif size == "all":
    n, k = 1000, 1; h = [random.randint(2, 10**9) for _ in range(n)]
else:
    n, k = 10**5, random.randint(1, 10**9); h = [random.randint(1, 10**9) for _ in range(n)]
print(n, k)
print(*h)
