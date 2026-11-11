t = int(input())
for _ in range(t):
    w = input().strip(); ok = True
    for i in range(len(w)):
        if w[i] != w[len(w) - 1 - i]: ok = False
    print('YES' if ok else 'NO')
