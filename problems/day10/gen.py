import random, sys
size, seed = sys.argv[1], int(sys.argv[2]); random.seed(seed)
def mat(hi, w):
    l = random.randint(0, hi); return (l, min(hi, l + random.randint(0, w)))
if size == "tiny": ms = [mat(10, 3) for _ in range(random.randint(1, 6))]
elif size == "small": ms = [mat(1000, 30) for _ in range(300)]
elif size == "nested": ms = [(i, 10**9 - i) for i in range(0, 200000)]; random.shuffle(ms)
elif size == "large": ms = [mat(10**9, 5000) for _ in range(200000)]
elif size == "chain": ms = [(i * 5000, i * 5000 + 5000) for i in range(200000)]; random.shuffle(ms)
else: ms = [(x, x) for x in (random.randint(0, 10**9) for _ in range(200000))]
print(len(ms)); print('\n'.join(f"{l} {r}" for l, r in ms))
