import random, sys, string
size, seed = sys.argv[1], int(sys.argv[2]); random.seed(seed)
def song(L, al): return ''.join(random.choice(al) for _ in range(L))
if size == "tiny": ws = [song(random.randint(1, 6), 'abc') for _ in range(random.randint(1, 5))]
elif size == "small": ws = [song(random.randint(1, 30), 'abcde') for _ in range(300)]
elif size == "many": ws = [song(random.randint(1, 5), 'ab') for _ in range(100000)]
elif size == "long_late":  # the only lonely letter is the very last one
    s = [c for c in 'abcdefghijklmnopqrstuvwxy' for _ in range(19999)]; random.shuffle(s); ws = [''.join(s) + 'z']
elif size == "long_none": s = list('abcdefghij' * 50000); random.shuffle(s); ws = [''.join(s)]
else: ws = [song(random.randint(1, 5000), string.ascii_lowercase) for _ in range(90)]
print(len(ws)); print('\n'.join(ws))
