import sys
d = sys.stdin.buffer.read().split()
n = int(d[0]); h = list(map(int, d[1:1 + n]))
ans, st = [-1] * n, []
for i, x in enumerate(h):
    while st and h[st[-1]] < x: ans[st.pop()] = i + 1
    st.append(i)
print(*ans)
