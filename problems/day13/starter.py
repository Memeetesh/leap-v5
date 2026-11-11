import sys
d = sys.stdin.read().split()
t = int(d[0])
songs = d[1:1 + t]

out = []
for s in songs:
    pass  # your code here: append "YES" or "NO"
print("\n".join(out))
