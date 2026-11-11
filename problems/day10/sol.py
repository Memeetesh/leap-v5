import sys
d = sys.stdin.buffer.read().split()
n = int(d[0])
it = iter(map(int, d[1:1 + 2 * n]))
ms = sorted(zip(it, it))
rafts, total = 0, 0
cl, cr = ms[0]
for l, r in ms[1:]:
    if l <= cr: cr = max(cr, r)
    else: rafts += 1; total += cr - cl; cl, cr = l, r
rafts += 1; total += cr - cl
print(rafts, total)
