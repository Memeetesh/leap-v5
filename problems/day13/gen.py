import random, sys
size, seed = sys.argv[1], int(sys.argv[2]); random.seed(seed)
P = {'(': ')', '[': ']', '{': '}'}
def bal(n):  # random balanced string of 2n chars
    s, st = [], []
    while len(s) < 2 * n:
        if st and (len(st) + len(s) >= 2 * n or random.random() < .5): s.append(P[st.pop()])
        else: o = random.choice('([{'); st.append(o); s.append(o)
    return ''.join(s)
def broken(n):
    s = list(bal(n)); i = random.randrange(len(s))
    s[i] = random.choice([c for c in '()[]{}' if c != s[i]]); return ''.join(s)
song = lambda n: bal(n) if random.random() < .5 else broken(n)
if size == "tiny": ss = [''.join(random.choice('()[]') for _ in range(random.randint(1, 6))) for _ in range(random.randint(1, 5))]
elif size == "small": ss = [song(random.randint(1, 10)) for _ in range(300)]
elif size == "many": ss = [song(random.randint(1, 4)) for _ in range(100000)]
elif size == "deep_yes": ss = ['(' * 250000 + '[' * 250000 + ']' * 250000 + ')' * 250000]
elif size == "deep_no": ss = ['{' * 499999 + '(' + ']' + '}' * 499999]
else: ss = [song(random.randint(1, 5000)) for _ in range(150)] + ['(', ')', '][', '[]']
print(len(ss)); print('\n'.join(ss))
