import sys
d = sys.stdin.read().split()
n = int(d[0])
frogs = [(d[1 + 2 * i], int(d[2 + 2 * i])) for i in range(n)]  # (name, height)

# your code here: sort and print the names, one per line
