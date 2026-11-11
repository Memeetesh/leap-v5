a, b = map(int, input().split())
s = a
for _ in range(abs(b)): s += 1 if b > 0 else -1
print(s)
