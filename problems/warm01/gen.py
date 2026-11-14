import random, sys
size, seed = sys.argv[1], int(sys.argv[2]); random.seed(seed)
print({"tiny": random.randint(1, 10), "small": random.randint(2, 200), "max": 1000}[size])
