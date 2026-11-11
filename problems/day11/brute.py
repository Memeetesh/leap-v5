n, q = map(int, input().split()); a = list(map(int, input().split()))
for _ in range(q):
    x = int(input()); print(sum(1 for v in a if v <= x))
