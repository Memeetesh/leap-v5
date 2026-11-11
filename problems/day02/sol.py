import sys
d = sys.stdin.read().split()
print('\n'.join('YES' if w == w[::-1] else 'NO' for w in d[1:1 + int(d[0])]))
