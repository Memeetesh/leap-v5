t = int(input())
for _ in range(t):
    w = input().strip(); ans = '-1'
    for ch in w:
        if w.count(ch) == 1: ans = ch; break
    print(ans)
