import bisect
n, k = map(int, input().split())
h = sorted(map(int, input().split()))
print(len(h) - bisect.bisect_right(h, k))
