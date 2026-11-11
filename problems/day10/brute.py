n = int(input()); ms = [list(map(int, input().split())) for _ in range(n)]
changed = True
while changed:  # keep merging any two mats that overlap or touch
    changed = False
    for i in range(len(ms)):
        for j in range(i + 1, len(ms)):
            a, b = ms[i], ms[j]
            if a[0] <= b[1] and b[0] <= a[1]:
                ms[i] = [min(a[0], b[0]), max(a[1], b[1])]; ms.pop(j); changed = True; break
        if changed: break
print(len(ms), sum(r - l for l, r in ms))
