n = int(input()); h = list(map(int, input().split()))
print(*[next((j + 1 for j in range(i + 1, n) if h[j] > h[i]), -1) for i in range(n)])
