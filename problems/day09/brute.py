n = int(input()); fs = []
for _ in range(n):
    a, h = input().split(); fs.append((a, int(h)))
for i in range(n):  # selection sort with the rule written out
    for j in range(i + 1, n):
        a, b = fs[i], fs[j]
        if b[1] > a[1] or (b[1] == a[1] and b[0] < a[0]): fs[i], fs[j] = b, a
for a, h in fs: print(a)
