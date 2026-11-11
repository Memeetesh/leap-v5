import sys
d = sys.stdin.read().split()
M = {')': '(', ']': '[', '}': '{'}
out = []
for s in d[1:1 + int(d[0])]:
    st = []
    for c in s:
        if c in M:
            if not st or st.pop() != M[c]: st = None; break
        else: st.append(c)
    out.append('YES' if st == [] else 'NO')
print('\n'.join(out))
