n = int(input())
a = input().split()
out = []
i = n - 1
while i >= 0:
    out.append(a[i])
    i -= 1
print(' '.join(out))
