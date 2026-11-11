import sys
d = sys.stdin.buffer.read().split()
n = int(d[0])
mats = [(int(d[1 + 2 * i]), int(d[2 + 2 * i])) for i in range(n)]  # (l, r)

# your code here: print the number of rafts and the total length covered
