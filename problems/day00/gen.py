import random, sys
size, seed = sys.argv[1], int(sys.argv[2]); random.seed(seed)
M = {"tiny": 10, "small": 1000, "big": 10**12, "max": 10**18}[size]
a, b = random.randint(-M, M), random.randint(-M, M)
if size == "max": a, b = 10**18, 10**18
print(a, b)
