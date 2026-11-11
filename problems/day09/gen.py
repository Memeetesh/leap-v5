import random, sys, string
size, seed = sys.argv[1], int(sys.argv[2]); random.seed(seed)
name = lambda L, al: ''.join(random.choice(al) for _ in range(random.randint(1, L)))
if size == "tiny": n = random.randint(1, 6); fs = [(name(2, 'ab'), random.randint(1, 3)) for _ in range(n)]
elif size == "small": fs = [(name(4, 'abc'), random.randint(1, 10)) for _ in range(300)]
elif size == "same_height": fs = [(name(10, string.ascii_lowercase), 42) for _ in range(100000)]
elif size == "large": fs = [(name(10, string.ascii_lowercase), random.randint(1, 10**9)) for _ in range(100000)]
else: fs = [(name(10, 'ab'), random.randint(1, 5)) for _ in range(100000)]
print(len(fs)); print('\n'.join(f"{a} {h}" for a, h in fs))
