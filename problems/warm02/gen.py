import random, sys
size, seed = sys.argv[1], int(sys.argv[2]); random.seed(seed)
if size == "tiny": n = random.randint(-10, 10)
elif size == "small": n = random.randint(1, 1000)
elif size == "neg": n = -random.randrange(1, 10**9, 2)
elif size == "zero": n = 0
elif size == "max": n = 10**18
else: n = -(10**18 - 1)
print(n)
