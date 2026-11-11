from collections import Counter
n = int(input()); w = [input().strip() for _ in range(n)]
print(sum(1 for i in range(n) for j in range(i + 1, n) if Counter(w[i]) == Counter(w[j])))
