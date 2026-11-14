import random, string, sys
size, seed = sys.argv[1], int(sys.argv[2]); random.seed(seed)
cons = "bcdfghjklmnpqrstvwxyz"
if size == "tiny": s = "".join(random.choice(string.ascii_lowercase) for _ in range(random.randint(1, 8)))
elif size == "small": s = "".join(random.choice(string.ascii_lowercase) for _ in range(random.randint(2, 100)))
elif size == "none": s = "".join(random.choice(cons) for _ in range(1000))
elif size == "all": s = "".join(random.choice("aeiou") for _ in range(1000))
else: s = "".join(random.choice(string.ascii_lowercase) for _ in range(10**5))
print(s)
