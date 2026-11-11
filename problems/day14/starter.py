import sys
d = sys.stdin.buffer.read().split()
n = int(d[0])
h = list(map(int, d[1:1 + n]))

ans = [-1] * n
# your code here: fill ans with the 1-based position of the nearest taller frog to the right
print(*ans)
