import random, sys
size, seed = sys.argv[1], int(sys.argv[2]); random.seed(seed)
def shuf(w): w = list(w); random.shuffle(w); return ''.join(w)
if size == "tiny": ws = [shuf(random.choice(['ab', 'ba', 'abc', 'a', 'cab', 'bb'])) for _ in range(random.randint(1, 7))]
elif size == "small": base = [''.join(random.choice('abc') for _ in range(random.randint(1, 4))) for _ in range(30)]; ws = [shuf(random.choice(base)) for _ in range(300)]
elif size == "same": ws = ['ribbit'] * 100000
elif size == "large": base = [''.join(random.choice('abcdefgh') for _ in range(random.randint(3, 8))) for _ in range(5000)]; ws = [shuf(random.choice(base)) for _ in range(100000)]
else: base = [''.join(random.choice('ab') for _ in range(20)) for _ in range(300)]; ws = [shuf(random.choice(base)) for _ in range(100000)]
print(len(ws)); print('\n'.join(ws))
