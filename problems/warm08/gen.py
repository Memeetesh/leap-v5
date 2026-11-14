import random, sys
size, seed = sys.argv[1], int(sys.argv[2]); random.seed(seed)
print({"tiny": random.randint(1, 6), "small": random.randint(2, 20), "one": 1, "max": 100}[size])
