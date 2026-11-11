import random, sys
size, seed = sys.argv[1], int(sys.argv[2]); random.seed(seed)
def pal(L, al):
    h = ''.join(random.choice(al) for _ in range(L // 2))
    return h + (random.choice(al) if L % 2 else '') + h[::-1]
def word(L, al):
    if random.random() < 0.5: return pal(L, al)
    w = list(pal(L, al))
    if L > 1: i = random.randrange(L // 2); w[i] = 'z' if w[i] != 'z' else 'y'  # break exactly one mirror pair
    return ''.join(w)
if size == "tiny": ws = [word(random.randint(1, 6), 'ab') for _ in range(random.randint(1, 5))]
elif size == "small": ws = [word(random.randint(1, 20), 'abc') for _ in range(200)]
elif size == "many": ws = [word(random.randint(1, 5), 'ab') for _ in range(100000)]
elif size == "long_yes": ws = [pal(499999, 'abcdefghij')]
elif size == "long_no":
    w = list(pal(500000, 'ab')); w[250000] = 'z' if w[250000] != 'z' else 'y'; ws = [''.join(w)]
else: ws = [word(random.randint(1, 5000), 'abcdefghijklmnopqrstuvwxyz') for _ in range(100)]
print(len(ws)); print('\n'.join(ws))
